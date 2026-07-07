"""
Accessibility analysis router.

Handles image upload and AI-powered accessibility analysis.
"""
from fastapi import APIRouter, UploadFile, File, Form
from typing import Optional
from app.services.ai.vision import VisionService
from app.services.ai.schemas import VisionAnalysisRequest, VisionAnalysisResponse

router = APIRouter()

# Initialize vision service
vision_service = VisionService()


@router.post("/analyze", response_model=VisionAnalysisResponse)
async def analyze_accessibility(
    image: UploadFile = File(..., description="Image file to analyze"),
    mobility_type: str = Form(default="wheelchair", description="User mobility type"),
    focus_areas: Optional[str] = Form(None, description="Comma-separated focus areas"),
):
    """
    Perform AI-powered accessibility analysis on uploaded image.

    Args:
        image: Image file to analyze
        mobility_type: User mobility type (wheelchair, walking, etc.)
        focus_areas: Optional comma-separated list of focus areas

    Returns:
        Vision analysis response with structured accessibility intelligence
    """
    # Read image data
    image_data = await image.read()

    # Parse focus areas if provided
    focus_areas_list = None
    if focus_areas:
        focus_areas_list = [area.strip() for area in focus_areas.split(",")]

    # Create analysis request
    request = VisionAnalysisRequest(
        mobility_type=mobility_type,
        focus_areas=focus_areas_list,
    )

    # Analyze image
    response = await vision_service.analyze_image(image_data, request)

    return response
