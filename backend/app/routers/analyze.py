"""
Accessibility analysis router.

Image upload -> Fireworks vision model, when a key is configured.  When
no key is configured this returns an honest success=false response saying
so - it never fabricates an analysis.
"""
import time
from typing import Optional

from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from app.services.ai.schemas import VisionAnalysisRequest, VisionAnalysisResponse
from app.services.ai.vision import VisionService, vision_configured
from app.store import get_store, record_history

router = APIRouter()

MAX_IMAGE_BYTES = 10 * 1024 * 1024  # 10 MB
ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}


def _sniff_mime(data: bytes) -> Optional[str]:
    if data.startswith(b"\xff\xd8\xff"):
        return "image/jpeg"
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image/png"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "image/webp"
    if data.startswith((b"GIF87a", b"GIF89a")):
        return "image/gif"
    return None


def _record_attempt(success: bool, metadata: dict) -> None:
    store = get_store()
    with store.transaction() as data:
        record_history(
            data,
            "analysis_attempted",
            "Accessibility analysis " + ("completed" if success else "attempted (not completed)"),
            {"success": success, **metadata},
        )


@router.post("/analyze", response_model=VisionAnalysisResponse)
async def analyze_accessibility(
    image: UploadFile = File(..., description="Image file to analyze"),
    mobility_type: str = Form(default="wheelchair", description="User mobility type"),
    focus_areas: Optional[str] = Form(None, description="Comma-separated focus areas"),
):
    """AI accessibility analysis of an uploaded image.

    Validates type (JPEG/PNG/WebP/GIF, checked by magic bytes) and size
    (<= 10 MB).  Without a configured vision provider key, returns
    success=false explaining that, and records the attempt in history.
    """
    start = time.time()
    image_data = await image.read()

    if not image_data:
        raise HTTPException(status_code=400, detail="Uploaded image is empty")
    if len(image_data) > MAX_IMAGE_BYTES:
        raise HTTPException(status_code=413, detail="Image exceeds the 10 MB limit")
    mime_type = _sniff_mime(image_data)
    if mime_type is None or mime_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=415,
            detail="Unsupported image type: upload a JPEG, PNG, WebP or GIF image",
        )

    if not vision_configured():
        _record_attempt(False, {"reason": "vision_provider_not_configured",
                                "mobility_type": mobility_type, "bytes": len(image_data)})
        return VisionAnalysisResponse(
            success=False,
            result=None,
            error=(
                "Vision provider not configured: set FIREWORKS_API_KEY on the "
                "backend to enable image analysis. No analysis was performed."
            ),
            processing_time_ms=int((time.time() - start) * 1000),
        )

    focus_areas_list = (
        [area.strip() for area in focus_areas.split(",") if area.strip()]
        if focus_areas else None
    )
    request = VisionAnalysisRequest(mobility_type=mobility_type, focus_areas=focus_areas_list)
    service = VisionService()
    try:
        response = await service.analyze_image(image_data, request, mime_type=mime_type)
    finally:
        await service.close()

    _record_attempt(
        response.success,
        {
            "mobility_type": mobility_type,
            "bytes": len(image_data),
            **({"score": response.result.accessibility_score} if response.result else {}),
            **({"error": response.error} if response.error else {}),
        },
    )
    return response
