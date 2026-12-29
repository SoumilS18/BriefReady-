from app.config import Settings
from app.schemas import ExtractionResult


class ExtractionError(Exception):
    """Raised when input extraction or validation fails."""

    def __init__(self, message: str, status_code: int = 400):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


def extract_from_text(raw_text: str, settings: Settings) -> ExtractionResult:
    """Validate and normalize pasted client request text."""
    normalized = raw_text.replace("\r\n", "\n").replace("\r", "\n").strip()

    if not normalized:
        raise ExtractionError(
            "Please paste a client request before generating a brief.",
            status_code=400,
        )

    if len(normalized) < 10:
        raise ExtractionError(
            "The client request is too short. Please include at least 10 characters of context.",
            status_code=400,
        )

    if len(normalized) > settings.max_text_length:
        raise ExtractionError(
            f"The client request exceeds the maximum length of {settings.max_text_length:,} characters.",
            status_code=413,
        )

    return ExtractionResult(
        source_type="text",
        original_text=normalized,
        filename=None,
        extraction_warnings=[],
    )
