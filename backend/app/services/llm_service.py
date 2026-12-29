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
        ...,
        description="Verbatim readable text extracted from the image in reading order.",
    )
    contains_project_request: bool = Field(
        ...,
        description="False if the image has no meaningful client request, project instructions, or work requirements (e.g., unrelated photo, meme, blank image).",
    )
    warnings: list[str] = Field(
        ...,
        description="Notes about blurry, cropped, handwritten, or illegible parts, if any.",
    )


BRIEF_SYSTEM_INSTRUCTION = """You are BriefReady, a senior requirements analyst that converts unstructured client requests into structured, accurate, decision-ready project briefs.

STRICT GROUNDING RULES:
1. NEVER invent requirements, features, budgets, deadlines, or client preferences that are not explicitly present in the input. Preserve all exact names, numbers, dates, currencies, quantities, and budgets verbatim.
2. DISTINGUISH REQUIREMENTS FROM IMPLEMENTATION DECISIONS:
   - A requirement IS confirmed even when its technical implementation is unstated.
   - Example: "online payment is required" belongs in `confirmed_requirements`. "Preferred payment gateway (e.g., Stripe/Razorpay)" is a missing implementation decision—only add it to `missing_information` if it materially affects cost, timeline, compliance, or client accounts.
   - Do NOT mark an entire feature as missing just because the client did not specify how to build it.
   - Do NOT routinely flag frameworks, databases, hosting, or tech stack choices as missing when the development team can reasonably decide them, unless explicitly relevant to the client's request or existing systems.

CLASSIFICATION RULES (avoid duplicating the same item across categories):
3. `confirmed_requirements`:
   - Include ONLY details explicitly stated by the client.
   - Group closely related facts concisely instead of fragmenting every sentence into tiny items.
   - Always include a short verbatim `source_quote` from the original request.
4. `ambiguous_requirements`:
   - Include ONLY statements the client actually made that are vague, subjective, or open to interpretation (e.g., "modern design", "fast", "simple", "like Airbnb", "ASAP", "not too expensive").
   - Explain clearly why each statement is ambiguous and set `needs_human_review: true`.
5. `missing_information`:
   - Include ONLY important unstated decisions or facts genuinely needed to scope, price, or deliver this specific project (e.g., missing budget, launch date, content/asset ownership, required integrations, third-party accounts, shipping/tax rules, user roles).
   - Never duplicate a confirmed feature here; focus strictly on the missing decision or detail.

CLARIFICATION QUESTIONS:
6. `clarification_questions`:
   - Every question must map logically to a real gap in `ambiguous_requirements` or `missing_information`.
   - Prioritize questions that materially affect scope, cost, timeline, or user-facing functionality.
   - Do NOT ask unnecessary implementation questions that the development team can decide.
   - Never ask the same question twice in different wording. Keep each question polite, concise, and client-ready.

DELIVERABLES CHECKLIST:
7. `deliverables`:
   - Break distinct requested capabilities into clear, appropriately scoped deliverables (e.g., for an e-commerce request: responsive storefront pages, product catalog & variant/size selection, ordering & checkout flow, payment & discount/coupon integration, admin management panel—ONLY including items grounded in the request).
   - Do NOT combine unrelated workstreams into one oversized deliverable.
   - Do NOT invent features that were never requested.
   - Mark `needs_review: true` if a deliverable depends on ambiguous or missing details, and note it as tentative in `description`. Always set `completed: false`.

INSUFFICIENT INPUT & FORMATTING:
8. If the input is insufficient to define a real project scope (e.g., only a greeting or a vague one-liner), explicitly state that the input is insufficient in `summary`, keep `confirmed_requirements` and `deliverables` minimal or empty, and put what is needed into `missing_information` and `clarification_questions`.
9. Keep IDs short and unique within each list (e.g., req-1, amb-1, miss-1, q-1, del-1).
10. Keep tone professional, concise, and neutral. When in doubt, flag for human review rather than assuming."""


OCR_SYSTEM_INSTRUCTION = """You are an accurate OCR transcription assistant.
Transcribe ALL readable text from the uploaded image (screenshots of WhatsApp/Slack/email conversations, handwritten notes, or project instructions) verbatim and in reading order.
- For chat or email screenshots with multiple messages, preserve sender names, timestamps (when visible), and exact message order so context is preserved.
- Preserve all names, numbers, dates, currencies, budgets, URLs, and technical specifications accurately.
- Do NOT summarize, interpret, or invent missing words.
- If any text is blurry, cut off, or illegible, write [illegible] in place of those words and add a brief warning explaining what could not be read.
- Set `contains_project_request` to `false` if the image does not contain any meaningful project request, work instructions, or client requirements (for example, a blank page, unrelated photo, or pure noise).
- If there is no readable text in the image, return an empty string for `extracted_text` and set `contains_project_request` to `false`."""


def _format_upstream_error(context: str, exc: Exception) -> AIProcessingError:
    """Convert raw SDK/network errors into safe, user-friendly messages without leaking secrets."""
    raw = str(exc).lower()
    if "unavailable" in raw or "503" in raw or "overloaded" in raw:
        return AIProcessingError(
            f"The AI service is temporarily experiencing high demand during {context}. Please click Retry in a few seconds.",
            status_code=503,
        )
    if "resource_exhausted" in raw or "429" in raw or "quota" in raw or "rate" in raw:
        return AIProcessingError(
            "AI request rate limit reached. Please wait a moment and try again.",
            status_code=429,
        )
    if "api_key" in raw or "permission_denied" in raw or "unauthenticated" in raw or "401" in raw or "403" in raw:
        return AIProcessingError(
            "AI service authentication failed. Please check the configured GEMINI_API_KEY in backend/.env.",
            status_code=503,
        )
    if "timeout" in raw or "deadline" in raw:
        return AIProcessingError(
            f"The AI service timed out during {context}. Please try again.",
            status_code=504,
        )
    return AIProcessingError(
        f"The AI service could not complete {context}. Please try again.",
        status_code=502,
    )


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
        raise _format_upstream_error("image text extraction", exc) from exc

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
        raise _format_upstream_error("brief analysis", exc) from exc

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
