from io import BytesIO
from fastapi import APIRouter, File, HTTPException, UploadFile
from fastapi.responses import StreamingResponse

from app.config import get_settings
from app.extractors.document_extractor import extract_from_document
from app.extractors.image_extractor import extract_from_image
from app.extractors.text_extractor import ExtractionError, extract_from_text
from app.schemas import ProjectBrief, TextAnalyzeRequest
from app.services.docx_exporter import build_brief_docx, make_safe_filename
from app.services.llm_service import (
    AIConfigurationError,
    AIProcessingError,
    analyze_extraction_to_brief,
)

router = APIRouter(prefix="/api/briefs", tags=["briefs"])


def _handle_brief_analysis(extract_fn) -> ProjectBrief:
    settings = get_settings()
    try:
        extraction = extract_fn(settings)
        return analyze_extraction_to_brief(extraction, settings)
    except ExtractionError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
    except AIConfigurationError as exc:
        raise HTTPException(status_code=503, detail=exc.message) from exc
    except AIProcessingError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@router.post("/analyze-text", response_model=ProjectBrief)
def analyze_text(payload: TextAnalyzeRequest) -> ProjectBrief:
    """Analyze pasted client request text and return a structured project brief."""
    return _handle_brief_analysis(
        lambda settings: extract_from_text(payload.text, settings)
    )


@router.post("/analyze-image", response_model=ProjectBrief)
async def analyze_image(file: UploadFile = File(...)) -> ProjectBrief:
    """Extract text from an uploaded image via vision AI and return a structured brief."""
    data = await file.read()
    return _handle_brief_analysis(
        lambda settings: extract_from_image(
            filename=file.filename,
            content_type=file.content_type,
            data=data,
            settings=settings,
        )
    )


@router.post("/analyze-document", response_model=ProjectBrief)
async def analyze_document(file: UploadFile = File(...)) -> ProjectBrief:
    """Extract text from an uploaded PDF or DOCX document and return a structured brief."""
    data = await file.read()
    return _handle_brief_analysis(
        lambda settings: extract_from_document(
            filename=file.filename,
            data=data,
            settings=settings,
            content_type=file.content_type,
        )
    )


@router.post("/export-docx")
def export_brief_docx(brief: ProjectBrief) -> StreamingResponse:
    """Generate and download a formatted Microsoft Word (.docx) copy of the brief."""
    try:
        docx_bytes = build_brief_docx(brief)
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail="Could not generate the Word document. Please try again.",
        ) from exc

    filename = make_safe_filename(brief.project_title)
    return StreamingResponse(
        BytesIO(docx_bytes),
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"',
        },
    )
