import json
from google import genai
from google.genai import types
from pydantic import BaseModel, Field

from app.config import Settings
from app.schemas import (
    ExtractionResult,
    LLMProjectBriefPayload,
    ProjectBrief,
    SourceMetadata,
)


class AIConfigurationError(Exception):
    """Raised when the LLM API key is missing or invalid."""

    def __init__(self, message: str):
        super().__init__(message)
        self.message = message


class AIProcessingError(Exception):
    """Raised when the LLM request fails or returns unusable output."""

    def __init__(self, message: str, status_code: int = 502):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


class _ImageOCRPayload(BaseModel):
    extracted_text: str = Field(
        default="",
        description="Verbatim readable text extracted from the image in reading order.",
    )
    contains_project_request: bool = Field(
        default=True,
        description="False if the image has no meaningful client request, project instructions, or work requirements (e.g., unrelated photo, meme, blank image).",
    )
    warnings: list[str] = Field(
        default_factory=list,
        description="Notes about blurry, cropped, handwritten, or illegible parts, if any.",
    )


BRIEF_SYSTEM_INSTRUCTION = """You are BriefReady, a careful project analyst that converts unstructured client requests into structured, factual project briefs.

STRICT GROUNDING RULES:
1. NEVER invent requirements, features, technologies, budgets, deadlines, or client preferences that are not explicitly present in the input.
2. Put ONLY explicitly stated facts in `confirmed_requirements`. Include a short `source_quote` verbatim from the input for each item.
3. Put vague, subjective, or open-to-interpretation statements (e.g., "modern design", "fast", "like Airbnb", "simple", "soon", "as cheap as possible") in `ambiguous_requirements` with `needs_human_review: true` and explain why they are unclear.
4. Put unstated essentials that affect scope, cost, or delivery (e.g., target audience, tech stack, hosting, budget, deadline, content/assets ownership, integrations, authentication, responsiveness, maintenance) in `missing_information`. Only list items that are genuinely missing from the input and relevant to this specific project.
5. Generate polite, actionable, client-ready `clarification_questions` directly tied to the ambiguous statements and missing information.
6. Build a practical `deliverables` checklist grounded strictly in the request. If a deliverable depends on unconfirmed details, mark `needs_review: true` and note it as tentative in the description. Do NOT mark any deliverable as completed (`completed: false`).
7. If the input is insufficient to define a real project scope (e.g., only a greeting or a vague one-liner), explicitly state that the input is insufficient in `summary`, keep `confirmed_requirements` and `deliverables` minimal or empty, and put what is needed into `missing_information` and `clarification_questions`.
8. Keep IDs short and unique within each list (e.g., req-1, amb-1, miss-1, q-1, del-1).
9. Keep tone professional, concise, and neutral. When in doubt, flag for human review rather than assuming."""


OCR_SYSTEM_INSTRUCTION = """You are an accurate OCR transcription assistant.
Transcribe ALL readable text from the uploaded image (screenshots of WhatsApp/Slack/email conversations, handwritten notes, or project instructions) verbatim and in reading order.
- For chat or email screenshots with multiple messages, preserve sender names, timestamps (when visible), and exact message order so context is preserved.
- Preserve all names, numbers, dates, currencies, budgets, URLs, and technical specifications accurately.
- Do NOT summarize, interpret, or invent missing words.
- If any text is blurry, cut off, or illegible, write [illegible] in place of those words and add a brief warning explaining what could not be read.
- Set `contains_project_request` to `false` if the image does not contain any meaningful project request, work instructions, or client requirements (for example, a blank page, unrelated photo, or pure noise).
- If there is no readable text in the image, return an empty string for `extracted_text` and set `contains_project_request` to `false`."""


def _get_client(settings: Settings) -> genai.Client:
    if not settings.has_api_key:
        raise AIConfigurationError(
            "GEMINI_API_KEY is not configured. Copy backend/.env.example to backend/.env, add your Gemini API key, and restart the backend server."
        )
    return genai.Client(api_key=settings.gemini_api_key)


def extract_text_from_image_bytes(
    image_bytes: bytes,
    mime_type: str,
    settings: Settings,
) -> tuple[str, list[str]]:
    """Extract verbatim readable text from image bytes using Gemini Vision."""
    client = _get_client(settings)

    try:
        response = client.models.generate_content(
            model=settings.gemini_model,
            contents=[
                types.Part.from_bytes(data=image_bytes, mime_type=mime_type),
                "Extract all readable text verbatim from this image.",
            ],
            config=types.GenerateContentConfig(
                system_instruction=OCR_SYSTEM_INSTRUCTION,
                temperature=0.0,
                response_mime_type="application/json",
                response_schema=_ImageOCRPayload,
            ),
        )
    except Exception as exc:
        raise AIProcessingError(
            f"Vision text extraction failed: {exc}",
            status_code=502,
        ) from exc

    raw = (response.text or "").strip()
    if not raw:
        raise AIProcessingError(
            "The vision model returned an empty response while reading the image.",
            status_code=502,
        )

    try:
        payload = _ImageOCRPayload.model_validate_json(raw)
    except Exception:
        # Fallback if the model returned non-JSON text unexpectedly
        return raw, ["OCR response was returned as plain text; please double-check extracted wording."]

    warnings = list(payload.warnings)
    if not payload.contains_project_request and payload.extracted_text.strip():
        warnings.append("__NO_PROJECT_REQUEST__")

    return payload.extracted_text, warnings


def analyze_extraction_to_brief(
    extraction: ExtractionResult,
    settings: Settings,
) -> ProjectBrief:
    """Run the common AI analysis pipeline on extracted text from any input method."""
    client = _get_client(settings)

    source_label = {
        "text": "Pasted text message/email",
        "image": f"Text extracted from uploaded image ({extraction.filename or 'image'})",
        "document": f"Text extracted from uploaded document ({extraction.filename or 'document'})",
    }[extraction.source_type]

    user_prompt = (
        f"Source type: {source_label}\n"
        "Analyze the following original client request strictly according to your instructions:\n\n"
        f"--- ORIGINAL CLIENT REQUEST ---\n{extraction.original_text}\n--- END OF REQUEST ---"
    )

    try:
        response = client.models.generate_content(
            model=settings.gemini_model,
            contents=user_prompt,
            config=types.GenerateContentConfig(
                system_instruction=BRIEF_SYSTEM_INSTRUCTION,
                temperature=0.1,
                response_mime_type="application/json",
                response_schema=LLMProjectBriefPayload,
            ),
        )
    except Exception as exc:
        raise AIProcessingError(
            f"AI analysis failed: {exc}",
            status_code=502,
        ) from exc

    raw = (response.text or "").strip()
    if not raw:
        raise AIProcessingError(
            "The AI model returned an empty response. Please try again.",
            status_code=502,
        )

    try:
        parsed = LLMProjectBriefPayload.model_validate_json(raw)
    except Exception as exc:
        try:
            # Handle rare markdown code-fence wrapping defensively
            cleaned = raw.removeprefix("```json").removeprefix("```").removesuffix("```").strip()
            parsed = LLMProjectBriefPayload.model_validate(json.loads(cleaned))
        except Exception as inner_exc:
            raise AIProcessingError(
                "The AI response did not match the expected structured JSON format. Please try again.",
                status_code=502,
            ) from inner_exc

    # Guarantee deliverables start unchecked even if the model sets a flag otherwise.
    for item in parsed.deliverables:
        item.completed = False

    ai_notes = [
        "AI-generated brief: verify all items against the Original Client Request before sending or quoting."
    ]
    if extraction.source_type == "image":
        ai_notes.append(
            "Input came from image text extraction. Double-check names, numbers, and dates against the original screenshot."
        )
    elif extraction.source_type == "document":
        ai_notes.append(
            "Input came from document text extraction. Verify any complex formatting or embedded graphics manually."
        )

    return ProjectBrief(
        **parsed.model_dump(),
        original_request=extraction.original_text,
        source_metadata=SourceMetadata(
            source_type=extraction.source_type,
            filename=extraction.filename,
            extraction_warnings=extraction.extraction_warnings,
        ),
        ai_notes=ai_notes,
    )
