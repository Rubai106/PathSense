"""
Route-related Pydantic schemas.
"""
from datetime import datetime
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any


class Route(BaseModel):
    """Schema for a route."""

    id: str = Field(..., description="Route ID")
    user_id: str = Field(..., description="User ID")
    name: str = Field(..., description="Route name")
    origin: Dict[str, Any] = Field(..., description="Origin coordinates and address")
    destination: Dict[str, Any] = Field(..., description="Destination coordinates and address")
    waypoints: List[Dict[str, Any]] = Field(default_factory=list, description="Route waypoints")
    distance: float = Field(..., ge=0, description="Route distance in meters")
    duration: int = Field(..., ge=0, description="Estimated duration in seconds")
    geometry: Optional[List[Dict[str, Any]]] = Field(None, description="Route geometry")
    accessibility_score: Optional[float] = Field(None, ge=0, le=100, description="Accessibility score")
    is_favorite: bool = Field(default=False, description="Favorite status")
    created_at: datetime = Field(default_factory=datetime.utcnow, description="Creation timestamp")
    updated_at: datetime = Field(default_factory=datetime.utcnow, description="Update timestamp")

    class Config:
        from_attributes = True


class RouteCreate(BaseModel):
    """Schema for creating a route."""

    name: str = Field(..., description="Route name")
    origin: Dict[str, Any] = Field(..., description="Origin coordinates and address")
    destination: Dict[str, Any] = Field(..., description="Destination coordinates and address")
    waypoints: List[Dict[str, Any]] = Field(default_factory=list, description="Route waypoints")
    mobility_type: str = Field(default="walking", description="Mobility type")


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
    """Schema for a hazard along route."""

    id: str = Field(..., description="Hazard ID")
    type: str = Field(..., description="Hazard type")
    location: List[float] = Field(..., description="Hazard coordinates [lng, lat]")
    severity: str = Field(..., description="Severity: low/medium/high")
    description: str = Field(..., description="Hazard description")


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
    hazards: List[RouteHazard] = Field(default_factory=list, description="Hazards on route")
    positive_features: List[RouteFeature] = Field(default_factory=list, description="Positive accessibility features")
    steps: List[RouteStep] = Field(default_factory=list, description="Turn-by-turn steps")


class RoutePlanRequest(BaseModel):
    """Schema for route planning request."""

    origin: List[float] = Field(..., description="Origin coordinates [lng, lat]")
    destination: List[float] = Field(..., description="Destination coordinates [lng, lat]")
    mobility_type: str = Field(default="wheelchair", description="Mobility type: walking/wheelchair/power_chair/low_vision")
    avoid_hazards: bool = Field(default=True, description="Whether to avoid hazards")


class RoutePlanResponse(BaseModel):
    """Schema for route planning response."""

    routes: List[PlannedRoute] = Field(..., description="List of planned routes")
