"""
AI vision analysis schemas.

Defines Pydantic models for accessibility analysis results from AI vision models.
"""
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any


class DetectedObject(BaseModel):
    """
    Schema for a detected object in the scene.
    """

    type: str = Field(..., description="Type of object (e.g., ramp, stairs, door)")
    confidence: float = Field(..., ge=0, le=100, description="Detection confidence percentage")
    location: Optional[Dict[str, Any]] = Field(None, description="Object location in image")
    description: Optional[str] = Field(None, description="Object description")


class Hazard(BaseModel):
    """
    Schema for a detected hazard.
    """

    type: str = Field(..., description="Type of hazard (e.g., uneven surface, obstacle)")
    severity: str = Field(..., description="Severity level (low, medium, high)")
    confidence: float = Field(..., ge=0, le=100, description="Detection confidence percentage")
    location: Optional[Dict[str, Any]] = Field(None, description="Hazard location in image")
    description: str = Field(..., description="Hazard description")


class PositiveFeature(BaseModel):
    """
    Schema for a positive accessibility feature.
    """

    type: str = Field(..., description="Type of feature (e.g., handrail, ramp)")
    confidence: float = Field(..., ge=0, le=100, description="Detection confidence percentage")
    location: Optional[Dict[str, Any]] = Field(None, description="Feature location in image")
    description: str = Field(..., description="Feature description")


class AccessibilityAnalysisResult(BaseModel):
    """
    Schema for complete accessibility analysis result from AI vision model.
    """

    accessibility_score: int = Field(..., ge=0, le=100, description="Overall accessibility score (0-100)")
    confidence: int = Field(..., ge=0, le=100, description="Analysis confidence percentage")
    scene_summary: str = Field(..., description="Brief summary of the scene")
    detected_objects: List[DetectedObject] = Field(default_factory=list, description="List of detected objects")
    hazards: List[Hazard] = Field(default_factory=list, description="List of detected hazards")
    positive_features: List[PositiveFeature] = Field(default_factory=list, description="List of positive features")
    reasoning: List[str] = Field(default_factory=list, description="Step-by-step reasoning")
    recommendation: str = Field(..., description="Accessibility recommendation")
    alternative_route: Optional[str] = Field(None, description="Suggested alternative route if needed")
    estimated_difficulty: str = Field(..., description="Estimated difficulty level (Low, Medium, High)")

    class Config:
        json_schema_extra = {
            "example": {
                "accessibility_score": 91,
                "confidence": 97,
                "scene_summary": "A well-maintained sidewalk with a wheelchair-accessible ramp and clear signage",
                "detected_objects": [
                    {
                        "type": "ramp",
                        "confidence": 95,
                        "location": {"x": 100, "y": 200, "width": 150, "height": 100},
                        "description": "Wheelchair ramp with appropriate slope",
                    }
                ],
                "hazards": [],
                "positive_features": [
                    {
                        "type": "handrail",
                        "confidence": 92,
                        "location": {"x": 120, "y": 180},
                        "description": "Sturdy handrail on both sides of ramp",
                    }
                ],
                "reasoning": [
                    "Detected wheelchair ramp with appropriate slope",
                    "Handrails present on both sides",
                    "Surface appears smooth and well-maintained",
                    "No obstacles detected in pathway",
                ],
                "recommendation": "This route is highly accessible for wheelchair users. The ramp meets accessibility standards with proper handrails.",
                "alternative_route": None,
                "estimated_difficulty": "Low",
            }
        }


class VisionAnalysisRequest(BaseModel):
    """
    Schema for vision analysis request.
    """

    mobility_type: str = Field(default="wheelchair", description="User mobility type")
    focus_areas: Optional[List[str]] = Field(
        default=None,
        description="Specific areas to focus analysis (e.g., ramps, stairs, doors)",
    )


class VisionAnalysisResponse(BaseModel):
    """
    Schema for vision analysis API response.
    """

    success: bool = Field(..., description="Whether analysis was successful")
    result: Optional[AccessibilityAnalysisResult] = Field(None, description="Analysis result if successful")
    error: Optional[str] = Field(None, description="Error message if unsuccessful")
    processing_time_ms: Optional[int] = Field(None, description="Processing time in milliseconds")
