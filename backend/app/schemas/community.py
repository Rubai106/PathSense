"""
Community report related Pydantic schemas.
"""
from datetime import datetime
from pydantic import BaseModel, Field
from typing import Optional, List


class CommunityReport(BaseModel):
    """Schema for a community report."""

    id: str = Field(..., description="Report ID")
    user_id: str = Field(..., description="User ID")
    location: dict = Field(..., description="Report location")
    hazard_type: str = Field(..., description="Type of hazard reported")
    description: str = Field(..., description="Report description")
    severity: str = Field(..., description="Hazard severity")
    images: List[str] = Field(default_factory=list, description="Report image URLs")
    status: str = Field(default="pending", description="Report status")
    upvotes: int = Field(default=0, ge=0, description="Number of upvotes")
    verified: bool = Field(default=False, description="Verification status")
    created_at: datetime = Field(default_factory=datetime.utcnow, description="Creation timestamp")
    updated_at: datetime = Field(default_factory=datetime.utcnow, description="Update timestamp")

    class Config:
        from_attributes = True


class ReportCreate(BaseModel):
    """Schema for creating a community report."""

    location: dict = Field(..., description="Report location")
    hazard_type: str = Field(..., description="Type of hazard reported")
    description: str = Field(..., min_length=10, description="Report description")
    severity: str = Field(..., description="Hazard severity")
    images: List[str] = Field(default_factory=list, description="Report image URLs")


class ReportUpdate(BaseModel):
    """Schema for updating a community report."""

    description: Optional[str] = Field(None, min_length=10)
    severity: Optional[str] = None
    status: Optional[str] = None
