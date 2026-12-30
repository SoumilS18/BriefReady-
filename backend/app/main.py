from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.routes.briefs import router as briefs_router
from app.schemas import HealthResponse

settings = get_settings()

app = FastAPI(
    title="BriefReady API",
    description="Converts unstructured client requests (text, images, PDF/DOCX) into structured, editable project briefs.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(settings.allowed_origins),
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

app.include_router(briefs_router)


@app.get("/", tags=["health"])
def root() -> dict[str, str]:
    return {
        "service": "BriefReady API",
        "status": "running",
        "health": "/api/health",
        "docs": "/docs",
    }


@app.get("/api/health", response_model=HealthResponse, tags=["health"])
def health_check() -> HealthResponse:
    current = get_settings()
    return HealthResponse(
        status="ok",
        ai_configured=current.has_api_key,
        model=current.gemini_model,
        max_upload_size_mb=current.max_upload_size_mb,
    )
