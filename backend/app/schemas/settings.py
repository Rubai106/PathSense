"""
Settings related Pydantic schemas.
"""
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any


class Settings(BaseModel):
    """Schema for user settings."""

    id: str = Field(..., description="Settings ID")
    user_id: str = Field(..., description="User ID")
    mobility_type: str = Field(default="walking", description="User mobility type")
    preferred_radius: int = Field(default=1000, ge=100, le=10000, description="Preferred search radius in meters")
    avoid_hazards: bool = Field(default=True, description="Avoid hazards preference")
    notification_enabled: bool = Field(default=True, description="Notification preference")
    language: str = Field(default="en", description="Preferred language")
    theme: str = Field(default="light", description="UI theme preference")
    custom_preferences: Dict[str, Any] = Field(default_factory=dict, description="Custom preferences")

    class Config:
        from_attributes = True


class SettingsUpdate(BaseModel):
    """Schema for updating user settings."""

    mobility_type: Optional[str] = None
    preferred_radius: Optional[int] = Field(None, ge=100, le=10000)
    avoid_hazards: Optional[bool] = None
    notification_enabled: Optional[bool] = None
    language: Optional[str] = None
    theme: Optional[str] = None
    custom_preferences: Optional[Dict[str, Any]] = None
