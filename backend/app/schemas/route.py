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
