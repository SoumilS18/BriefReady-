from io import BytesIO
from pathlib import Path
from docx import Document
from pypdf import PdfReader
from pypdf.errors import PdfReadError

from app.config import Settings
from app.extractors.text_extractor import ExtractionError
from app.schemas import ExtractionResult

ALLOWED_DOC_EXTENSIONS = {".pdf", ".docx"}


def _extract_pdf_text(data: bytes, filename: str) -> tuple[str, list[str]]:
    warnings: list[str] = []
    try:
        reader = PdfReader(BytesIO(data))
    except (PdfReadError, Exception) as exc:
        raise ExtractionError(
            f"Could not open PDF '{filename}'. The file may be corrupted or password-protected.",
            status_code=400,
        ) from exc

    if reader.is_encrypted:
        raise ExtractionError(
            f"PDF '{filename}' is password-protected. Please upload an unlocked PDF or paste its text.",
            status_code=400,
        )

    pages_text: list[str] = []
    empty_pages = 0
    for idx, page in enumerate(reader.pages, start=1):
        try:
            page_text = (page.extract_text() or "").strip()
        except Exception:
            page_text = ""
        if page_text:
            pages_text.append(page_text)
        else:
            empty_pages += 1

    if empty_pages and pages_text:
        warnings.append(
            f"{empty_pages} page(s) contained no extractable text (possibly scanned images)."
        )

    return "\n\n".join(pages_text).strip(), warnings


def _extract_docx_text(data: bytes, filename: str) -> tuple[str, list[str]]:
    warnings: list[str] = []
    try:
        doc = Document(BytesIO(data))
    except Exception as exc:
        raise ExtractionError(
            f"Could not read DOCX '{filename}'. The file may be corrupted or not a valid Word document.",
            status_code=400,
        ) from exc

    parts: list[str] = []
    for paragraph in doc.paragraphs:
        text = paragraph.text.strip()
        if text:
            parts.append(text)

    # Also capture table content, which clients frequently use for requirements or timelines.
    for table in doc.tables:
        for row in table.rows:
            cells = [cell.text.strip().replace("\n", " ") for cell in row.cells]
            if any(cells):
                parts.append(" | ".join(cells))

    return "\n".join(parts).strip(), warnings


def extract_from_document(
    filename: str | None,
    data: bytes,
    settings: Settings,
) -> ExtractionResult:
    """Validate an uploaded PDF or DOCX document and extract its text."""
    safe_name = Path(filename or "uploaded_document").name
    ext = Path(safe_name).suffix.lower()

    if ext not in ALLOWED_DOC_EXTENSIONS:
        raise ExtractionError(
            f"Unsupported document format '{ext or 'unknown'}'. Please upload a PDF or DOCX file.",
            status_code=400,
        )

    if not data:
        raise ExtractionError(
            "The uploaded document is empty. Please choose a valid file.",
            status_code=400,
        )

    if len(data) > settings.max_upload_size_bytes:
        raise ExtractionError(
            f"Document '{safe_name}' exceeds the {settings.max_upload_size_mb} MB size limit.",
            status_code=413,
        )

    if ext == ".pdf":
        extracted_text, warnings = _extract_pdf_text(data, safe_name)
    else:
        extracted_text, warnings = _extract_docx_text(data, safe_name)

    if not extracted_text:
        raise ExtractionError(
            f"No readable text could be extracted from '{safe_name}'. If it is a scanned PDF, try uploading a screenshot in the Image tab or pasting the text.",
            status_code=422,
        )

    if len(extracted_text) > settings.max_text_length:
        extracted_text = extracted_text[: settings.max_text_length]
        warnings.append(
            f"Document text was truncated to {settings.max_text_length:,} characters for analysis."
        )

    return ExtractionResult(
        source_type="document",
        original_text=extracted_text,
        filename=safe_name,
        extraction_warnings=warnings,
    )
