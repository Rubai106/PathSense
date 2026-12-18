"""
Route-related Pydantic schemas.
"""
from datetime import datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field, field_validator


def _validate_lng_lat(value: List[float]) -> List[float]:
    if len(value) != 2:
        raise ValueError("coordinates must be [lng, lat]")
    lng, lat = value
    if not -180 <= lng <= 180:
        raise ValueError("longitude must be between -180 and 180")
    if not -90 <= lat <= 90:
        raise ValueError("latitude must be between -90 and 90")
    return value


class Route(BaseModel):
    """Schema for a saved route."""

    id: str = Field(..., description="Route ID")
    user_id: str = Field(..., description="User ID")
    name: str = Field(..., description="Route name")
    origin: Dict[str, Any] = Field(..., description="Origin coordinates and address")
    destination: Dict[str, Any] = Field(..., description="Destination coordinates and address")
    waypoints: List[Dict[str, Any]] = Field(default_factory=list, description="Route waypoints")
    distance: float = Field(..., ge=0, description="Route distance in meters")
    duration: int = Field(..., ge=0, description="Estimated duration in seconds")
    geometry: Optional[List[List[float]]] = Field(None, description="Route geometry [lng, lat]")
    accessibility_score: Optional[float] = Field(None, ge=0, le=100, description="Accessibility score")
    is_favorite: bool = Field(default=False, description="Favorite status")
    created_at: datetime = Field(..., description="Creation timestamp")
    updated_at: datetime = Field(..., description="Update timestamp")


class RouteCreate(BaseModel):
    """Schema for creating a saved route.

    origin/destination are {lat, lng} objects (an optional address/name
    may ride along and is preserved).
    """

    name: str = Field(..., min_length=1, description="Route name")
    origin: Dict[str, Any] = Field(..., description="Origin {lat, lng}")
    destination: Dict[str, Any] = Field(..., description="Destination {lat, lng}")
    waypoints: List[Dict[str, Any]] = Field(default_factory=list, description="Route waypoints")
    mobility_type: str = Field(default="walking", description="Mobility type")
    user_id: Optional[str] = Field(None, max_length=100, description="Owner ID, if known")


class RouteUpdate(BaseModel):
    """Schema for updating a route."""

    name: Optional[str] = None
    is_favorite: Optional[bool] = None


class RouteStep(BaseModel):
    """Schema for a step in route directions."""

    instruction: str = Field(..., description="Step instruction")
    distance: float = Field(..., description="Step distance in meters")
    duration: int = Field(..., description="Step duration in seconds")


class RouteHazard(BaseModel):
    """Schema for a hazard along route (a stored community report)."""

    id: str = Field(..., description="Report ID")
    type: str = Field(..., description="Hazard type")
    location: List[float] = Field(..., description="Hazard coordinates [lng, lat]")
    severity: str = Field(..., description="Severity: low/medium/high")
    description: str = Field(..., description="Hazard description")
    distance_m: Optional[float] = Field(None, description="Distance from route geometry, meters")
    status: Optional[str] = Field(None, description="Report status")


class RouteFeature(BaseModel):
    """Schema for a positive accessibility feature along route."""

    id: str = Field(..., description="Feature ID")
    type: str = Field(..., description="Feature type")
    location: List[float] = Field(..., description="Feature coordinates [lng, lat]")
    description: str = Field(..., description="Feature description")


class PlannedRoute(BaseModel):
    """Schema for a single planned route."""

    id: str = Field(..., description="Route ID")
    name: str = Field(..., description="Route name")
    geometry: List[List[float]] = Field(..., description="Route coordinates [lng, lat]")
    distance: float = Field(..., ge=0, description="Route distance in meters")
    duration: int = Field(..., ge=0, description="Estimated duration in seconds")
    accessibility_score: int = Field(..., ge=0, le=100, description="Accessibility score 0-100")
    hazards: List[RouteHazard] = Field(default_factory=list, description="Stored reports near route")
    positive_features: List[RouteFeature] = Field(default_factory=list, description="Positive features")
    steps: List[RouteStep] = Field(default_factory=list, description="Turn-by-turn steps")
    # Optional provenance fields (additive; older clients ignore them).
    source: Optional[str] = Field(None, description="osrm_foot | osrm_demo | straight_line_fallback")
    is_fallback: bool = Field(False, description="True when geometry is an estimate, not routed")
    warning: Optional[str] = Field(None, description="Set when the route is degraded/estimated")


class RoutePlanRequest(BaseModel):
    """Schema for route planning request."""

    origin: List[float] = Field(..., description="Origin coordinates [lng, lat]")
    destination: List[float] = Field(..., description="Destination coordinates [lng, lat]")
    mobility_type: str = Field(default="wheelchair", description="Mobility type")
    avoid_hazards: bool = Field(default=True, description="Rank safer routes first")

    @field_validator("origin", "destination")
    @classmethod
    def _check_coords(cls, v: List[float]) -> List[float]:
        return _validate_lng_lat(v)


class RoutePlanResponse(BaseModel):
    """Schema for route planning response."""

    routes: List[PlannedRoute] = Field(..., description="List of planned routes")
    source: Optional[str] = Field(None, description="Routing source for these routes")
    warning: Optional[str] = Field(None, description="Set when routes are degraded/estimated")
