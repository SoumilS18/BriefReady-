from io import BytesIO
from pathlib import Path
from docx import Document
from docx.oxml.text.paragraph import CT_P
from docx.oxml.table import CT_Tbl
from docx.table import Table
from docx.text.paragraph import Paragraph
from pypdf import PdfReader
from pypdf.errors import PdfReadError

from app.config import Settings
from app.extractors.text_extractor import ExtractionError
from app.schemas import ExtractionResult
from app.services.llm_service import (
    AIConfigurationError,
    AIProcessingError,
    extract_text_from_image_bytes,
)

ALLOWED_DOC_EXTENSIONS = {".pdf", ".docx"}
ALLOWED_MIME_BY_EXT = {
    ".pdf": {"application/pdf", "application/x-pdf", "application/octet-stream", ""},
    ".docx": {
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/zip",
        "application/octet-stream",
        "",
    },
}


def _guess_image_mime(image_name: str | None) -> str:
    ext = Path(image_name or "").suffix.lower()
    if ext in {".jpg", ".jpeg"}:
        return "image/jpeg"
    if ext == ".webp":
        return "image/webp"
    return "image/png"


def _ocr_scanned_pdf_page(page, page_num: int, settings: Settings) -> tuple[str, list[str]]:
    """Fallback OCR for scanned PDF pages by reading embedded page images via Gemini Vision."""
    warnings: list[str] = []
    ocr_chunks: list[str] = []

    try:
        images = list(getattr(page, "images", []))
    except Exception:
        return "", [f"Page {page_num} had no extractable text and embedded images could not be inspected."]

    if not images:
        return "", []

    # Cap per-page OCR calls to avoid runaway latency on decorative image-heavy pages.
    for img_obj in images[:3]:
        img_bytes = getattr(img_obj, "data", None)
        if not img_bytes:
            continue
        mime = _guess_image_mime(getattr(img_obj, "name", None))
        try:
            text, img_warnings = extract_text_from_image_bytes(
                image_bytes=img_bytes,
                mime_type=mime,
                settings=settings,
            )
            cleaned = text.strip()
            if cleaned:
                ocr_chunks.append(cleaned)
            warnings.extend(
                w for w in img_warnings if w != "__NO_PROJECT_REQUEST__"
            )
        except AIConfigurationError:
            raise
        except AIProcessingError:
            warnings.append(
                f"OCR fallback failed for an image on page {page_num}."
            )

    if ocr_chunks:
        warnings.append(
            f"Page {page_num} appeared to be scanned; text was extracted using vision OCR. Please verify numbers, names, and dates."
        )

    return "\n".join(ocr_chunks).strip(), warnings


def _extract_pdf_text(
    data: bytes,
    filename: str,
    settings: Settings,
) -> tuple[str, list[str]]:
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

    total_pages = len(reader.pages)
    if total_pages == 0:
        raise ExtractionError(
            f"PDF '{filename}' contains no pages.",
            status_code=400,
        )

    pages_text: list[str] = []
    empty_pages = 0

    for idx, page in enumerate(reader.pages, start=1):
        try:
            page_text = (page.extract_text() or "").strip()
        except Exception:
            page_text = ""

        if not page_text:
            # Scanned PDF fallback: try vision OCR on embedded page images if configured.
            ocr_text, ocr_warnings = _ocr_scanned_pdf_page(page, idx, settings)
            warnings.extend(ocr_warnings)
            if ocr_text:
                page_text = ocr_text

        if page_text:
            if total_pages > 1:
                pages_text.append(f"[Page {idx}]\n{page_text}")
            else:
                pages_text.append(page_text)
        else:
            empty_pages += 1

    if empty_pages and pages_text:
        warnings.append(
            f"{empty_pages} page(s) contained no extractable text (possibly blank or unreadable scans)."
        )

    return "\n\n".join(pages_text).strip(), warnings


def _extract_docx_text(data: bytes, filename: str) -> tuple[str, list[str]]:
    """Extract paragraphs and tables in their exact logical reading order."""
    warnings: list[str] = []
    try:
        doc = Document(BytesIO(data))
    except Exception as exc:
        raise ExtractionError(
            f"Could not read DOCX '{filename}'. The file may be corrupted or not a valid Word document.",
            status_code=400,
        ) from exc

    parts: list[str] = []
    for child in doc.element.body.iterchildren():
        if isinstance(child, CT_P):
            text = Paragraph(child, doc).text.strip()
            if text:
                parts.append(text)
        elif isinstance(child, CT_Tbl):
            table = Table(child, doc)
            table_rows: list[str] = []
            for row in table.rows:
                cells = [cell.text.strip().replace("\n", " ") for cell in row.cells]
                if any(cells):
                    table_rows.append(" | ".join(cells))
            if table_rows:
                parts.append("\n".join(table_rows))

    return "\n\n".join(parts).strip(), warnings


def extract_from_document(
    filename: str | None,
    data: bytes,
    settings: Settings,
    content_type: str | None = None,
) -> ExtractionResult:
    """Validate an uploaded PDF or DOCX document and extract its text."""
    safe_name = Path(filename or "uploaded_document").name
    ext = Path(safe_name).suffix.lower()

    if ext not in ALLOWED_DOC_EXTENSIONS:
        raise ExtractionError(
            f"Unsupported document format '{ext or 'unknown'}'. Please upload a PDF or DOCX file.",
            status_code=400,
        )

    normalized_mime = (content_type or "").split(";")[0].strip().lower()
    if normalized_mime not in ALLOWED_MIME_BY_EXT[ext]:
        raise ExtractionError(
            f"Invalid MIME type '{normalized_mime}' for '{safe_name}'. Please upload a valid {ext.upper().lstrip('.')} document.",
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
        extracted_text, warnings = _extract_pdf_text(data, safe_name, settings)
    else:
        extracted_text, warnings = _extract_docx_text(data, safe_name)

    if not extracted_text:
        raise ExtractionError(
            f"No readable text could be extracted from '{safe_name}'. If it is a scanned PDF, try uploading a screenshot in the Image tab or pasting the text.",
            status_code=422,
        )

    if len(extracted_text) < 10:
        raise ExtractionError(
            f"Document '{safe_name}' does not contain enough readable text to analyze as a project request.",
            status_code=422,
        )

    if len(extracted_text) > settings.max_text_length:
        raise ExtractionError(
            f"Document '{safe_name}' contains {len(extracted_text):,} characters, which exceeds the {settings.max_text_length:,}-character limit. Please upload a shorter section or split it into parts so nothing is silently omitted.",
            status_code=413,
        )

    return ExtractionResult(
        source_type="document",
        original_text=extracted_text,
        filename=safe_name,
        extraction_warnings=warnings,
    )
