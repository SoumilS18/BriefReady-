from io import BytesIO
from pathlib import Path
from PIL import Image, UnidentifiedImageError

from app.config import Settings
from app.extractors.text_extractor import ExtractionError
from app.schemas import ExtractionResult
from app.services.llm_service import extract_text_from_image_bytes

ALLOWED_IMAGE_EXTENSIONS = {".png", ".jpg", ".jpeg", ".webp"}
ALLOWED_IMAGE_MIME_TYPES = {
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
}


def extract_from_image(
    filename: str | None,
    content_type: str | None,
    data: bytes,
    settings: Settings,
) -> ExtractionResult:
    """Validate an uploaded image and extract readable text via a vision model."""
    safe_name = Path(filename or "uploaded_image").name
    ext = Path(safe_name).suffix.lower()

    if ext not in ALLOWED_IMAGE_EXTENSIONS:
        raise ExtractionError(
            f"Unsupported image format '{ext or 'unknown'}'. Please upload a PNG, JPG, JPEG, or WEBP image.",
            status_code=400,
        )

    if not data:
        raise ExtractionError(
            "The uploaded image file is empty. Please choose a valid image.",
            status_code=400,
        )

    if len(data) > settings.max_upload_size_bytes:
        raise ExtractionError(
            f"Image '{safe_name}' exceeds the {settings.max_upload_size_mb} MB size limit.",
            status_code=413,
        )

    # Verify the bytes actually represent a readable image.
    try:
        with Image.open(BytesIO(data)) as img:
            img.verify()
    except (UnidentifiedImageError, OSError, ValueError) as exc:
        raise ExtractionError(
            f"Could not read image '{safe_name}'. The file may be corrupted or not a valid image.",
            status_code=400,
        ) from exc

    mime_type = (content_type or "").split(";")[0].strip().lower()
    if mime_type not in ALLOWED_IMAGE_MIME_TYPES.values():
        mime_type = ALLOWED_IMAGE_MIME_TYPES[ext]

    extracted_text, warnings = extract_text_from_image_bytes(
        image_bytes=data,
        mime_type=mime_type,
        settings=settings,
    )

    cleaned = extracted_text.strip()
    if not cleaned:
        raise ExtractionError(
            f"No readable text was found in '{safe_name}'. Try a clearer, higher-contrast image or paste the text manually.",
            status_code=422,
        )

    if "__NO_PROJECT_REQUEST__" in warnings:
        raise ExtractionError(
            f"The image '{safe_name}' does not appear to contain project requirements or client instructions. Please upload a relevant screenshot, email, or note.",
            status_code=422,
        )

    return ExtractionResult(
        source_type="image",
        original_text=cleaned,
        filename=safe_name,
        extraction_warnings=warnings,
    )
