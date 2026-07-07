"""
Dashboard metrics related Pydantic schemas.
"""
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any


class DashboardMetrics(BaseModel):
    """Schema for dashboard metrics."""

    total_routes: int = Field(..., ge=0, description="Total number of routes")
    total_reports: int = Field(..., ge=0, description="Total number of community reports")
    pending_reports: int = Field(..., ge=0, description="Number of pending reports")
    average_accessibility_score: float = Field(..., ge=0, le=100, description="Average accessibility score")
    recent_activity: list = Field(default_factory=list, description="Recent activity items")
    hazard_distribution: Dict[str, int] = Field(default_factory=dict, description="Hazard type distribution")
    weekly_stats: Dict[str, Any] = Field(default_factory=dict, description="Weekly statistics")


class AccessibilityReport(BaseModel):
    """Schema for accessibility report."""

    report_id: str = Field(..., description="Report ID")
    route_id: str = Field(..., description="Route ID")
    overall_score: float = Field(..., ge=0, le=100, description="Overall accessibility score")
    factors: Dict[str, float] = Field(default_factory=dict, description="Accessibility factors")
    recommendations: list = Field(default_factory=list, description="Accessibility recommendations")
    generated_at: str = Field(..., description="Report generation timestamp")
