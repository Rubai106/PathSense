"""
Accessibility analysis related Pydantic schemas.
"""
from datetime import datetime
from pydantic import BaseModel, Field
from typing import Optional, List


class Hazard(BaseModel):
    """Schema for a hazard."""

    id: str = Field(..., description="Hazard ID")
    type: str = Field(..., description="Hazard type")
    severity: str = Field(..., description="Hazard severity level")
    location: dict = Field(..., description="Hazard location coordinates")
    description: Optional[str] = Field(None, description="Hazard description")


class AccessibilityAnalysis(BaseModel):
    """Schema for accessibility analysis."""

    id: str = Field(..., description="Analysis ID")
    route_id: str = Field(..., description="Associated route ID")
    overall_score: float = Field(..., ge=0, le=100, description="Overall accessibility score")
    sidewalk_quality: float = Field(..., ge=0, le=100, description="Sidewalk quality score")
    crosswalk_safety: float = Field(..., ge=0, le=100, description="Crosswalk safety score")
    lighting: float = Field(..., ge=0, le=100, description="Lighting score")
    hazards: List[Hazard] = Field(default_factory=list, description="List of hazards")
    recommendations: List[str] = Field(default_factory=list, description="Accessibility recommendations")
    created_at: datetime = Field(default_factory=datetime.utcnow, description="Creation timestamp")


class AnalysisRequest(BaseModel):
    """Schema for analysis request."""

    origin: dict = Field(..., description="Origin coordinates")
    destination: dict = Field(..., description="Destination coordinates")
    mobility_type: str = Field(default="walking", description="User mobility type")
    preferences: Optional[dict] = Field(None, description="User accessibility preferences")


class AnalysisResponse(BaseModel):
    """Schema for analysis response."""

    analysis_id: str = Field(..., description="Analysis ID")
    status: str = Field(..., description="Analysis status")
    result: Optional[AccessibilityAnalysis] = Field(None, description="Analysis result")
    message: Optional[str] = Field(None, description="Status message")
