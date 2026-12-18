"""
Community report related Pydantic schemas.
"""
from datetime import datetime
from typing import List, Literal, Optional

from pydantic import BaseModel, Field, field_validator

Severity = Literal["low", "medium", "high"]
ReportStatus = Literal["pending", "verified", "resolved", "rejected"]


class ReportLocation(BaseModel):
    """Validated report coordinates."""

    lat: float = Field(..., ge=-90, le=90, description="Latitude")
    lng: float = Field(..., ge=-180, le=180, description="Longitude")


class CommunityReport(BaseModel):
    """Schema for a community report."""

    id: str = Field(..., description="Report ID")
    user_id: str = Field(..., description="Reporter ID ('anonymous' when unauthenticated)")
    username: Optional[str] = Field(None, description="Reporter display name, if supplied")
    location: ReportLocation = Field(..., description="Report location")
    hazard_type: str = Field(..., description="Type of hazard reported")
    description: str = Field(..., description="Report description")
    severity: Severity = Field(..., description="Hazard severity")
    images: List[str] = Field(default_factory=list, description="Report image URLs")
    status: ReportStatus = Field(default="pending", description="Report status")
    upvotes: int = Field(default=0, ge=0, description="Number of upvotes")
    verified: bool = Field(default=False, description="True when status is 'verified'")
    created_at: datetime = Field(..., description="Creation timestamp")
    updated_at: datetime = Field(..., description="Update timestamp")


class ReportCreate(BaseModel):
    """Schema for creating a community report."""

    location: ReportLocation = Field(..., description="Report location {lat, lng}")
    hazard_type: str = Field(..., min_length=1, max_length=100, description="Type of hazard")
    description: str = Field(..., min_length=1, max_length=2000, description="Report description")
    severity: Severity = Field(..., description="Hazard severity: low | medium | high")
    images: List[str] = Field(default_factory=list, description="Report image URLs")
    user_id: Optional[str] = Field(None, max_length=100, description="Reporter ID, if known")
    username: Optional[str] = Field(None, max_length=100, description="Reporter display name")

    @field_validator("severity", mode="before")
    @classmethod
    def _normalise_severity(cls, v: object) -> object:
        return v.strip().lower() if isinstance(v, str) else v

    @field_validator("hazard_type", "description", mode="before")
    @classmethod
    def _strip(cls, v: object) -> object:
        return v.strip() if isinstance(v, str) else v


class ReportStatusUpdate(BaseModel):
    """Schema for PATCH /reports/{id}/status."""

    status: ReportStatus = Field(..., description="pending | verified | resolved | rejected")

    @field_validator("status", mode="before")
    @classmethod
    def _normalise_status(cls, v: object) -> object:
        return v.strip().lower() if isinstance(v, str) else v


class ReportUpdate(BaseModel):
    """Schema for updating a community report."""

    description: Optional[str] = Field(None, min_length=1)
    severity: Optional[Severity] = None
    status: Optional[ReportStatus] = None


class ReportsResponse(BaseModel):
    """Paginated reports list."""

    reports: List[CommunityReport]
    total: int
    page: int
    page_size: int
