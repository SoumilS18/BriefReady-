from typing import Literal
from pydantic import BaseModel, Field


SourceType = Literal["text", "image", "document"]
PriorityLevel = Literal["high", "medium", "low"]


class TextAnalyzeRequest(BaseModel):
    text: str = Field(..., min_length=1, description="Raw client request text.")


class ExtractionResult(BaseModel):
    source_type: SourceType
    original_text: str
    filename: str | None = None
    extraction_warnings: list[str] = Field(default_factory=list)


class SourceMetadata(BaseModel):
    source_type: SourceType
    filename: str | None = None
    extraction_warnings: list[str] = Field(default_factory=list)


class ConfirmedRequirement(BaseModel):
    id: str = Field(..., description="Short unique ID such as req-1.")
    text: str = Field(..., description="Clear requirement explicitly stated by the client.")
    category: str = Field(
        default="General",
        description="Short category like Scope, Design, Technical, Timeline, Budget, or Content.",
    )
    source_quote: str = Field(
        default="",
        description="Short verbatim quote from the original request supporting this requirement.",
    )


class AmbiguousRequirement(BaseModel):
    id: str = Field(..., description="Short unique ID such as amb-1.")
    text: str = Field(..., description="Statement from the client that is vague or open to interpretation.")
    reason: str = Field(..., description="Why this requirement is unclear or ambiguous.")
    needs_human_review: bool = Field(
        default=True,
        description="Flag indicating a human should verify or clarify before starting work.",
    )


class MissingInformation(BaseModel):
    id: str = Field(..., description="Short unique ID such as miss-1.")
    item: str = Field(..., description="Specific missing detail or undecided project decision.")
    why_it_matters: str = Field(..., description="Brief explanation of why this gap affects scope, cost, or delivery.")
    priority: PriorityLevel = Field(default="medium")


class ClarificationQuestion(BaseModel):
    id: str = Field(..., description="Short unique ID such as q-1.")
    question: str = Field(..., description="Direct, polite question to send to the client.")
    context: str = Field(
        default="",
        description="Optional short note explaining which gap or ambiguity this resolves.",
    )
    priority: PriorityLevel = Field(default="medium")


class DeliverableItem(BaseModel):
    id: str = Field(..., description="Short unique ID such as del-1.")
    title: str = Field(..., description="Concrete deliverable title.")
    description: str = Field(
        default="",
        description="Short description grounded in confirmed requirements, or marked tentative if pending clarification.",
    )
    completed: bool = Field(default=False)
    needs_review: bool = Field(
        default=False,
        description="True if this deliverable depends on unclear or missing details.",
    )


class LLMProjectBriefPayload(BaseModel):
    """Schema requested directly from the LLM (without source metadata or verbatim input)."""

    project_title: str = Field(
        ...,
        description="Short descriptive project title grounded in the client request.",
    )
    summary: str = Field(
        ...,
        description="1-2 sentence neutral summary of what the client asked for, without inventing details.",
    )
    confirmed_requirements: list[ConfirmedRequirement] = Field(default_factory=list)
    ambiguous_requirements: list[AmbiguousRequirement] = Field(default_factory=list)
    missing_information: list[MissingInformation] = Field(default_factory=list)
    clarification_questions: list[ClarificationQuestion] = Field(default_factory=list)
    deliverables: list[DeliverableItem] = Field(default_factory=list)


class ProjectBrief(LLMProjectBriefPayload):
    """Complete API response returned to the frontend."""

    original_request: str
    source_metadata: SourceMetadata
    ai_notes: list[str] = Field(default_factory=list)


class HealthResponse(BaseModel):
    status: str
    ai_configured: bool
    model: str
    max_upload_size_mb: int
