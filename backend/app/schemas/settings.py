"""
Settings related Pydantic schemas.
"""
from typing import Any, Dict, Optional

from pydantic import BaseModel, Field, field_validator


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


# Backwards-compatible alias (older code imported this name).
UserSettings = Settings


class SettingsUpdate(BaseModel):
    """Schema for updating user settings (partial; omitted fields keep
    their current values)."""

    mobility_type: Optional[str] = Field(None, min_length=1, max_length=50)
    preferred_radius: Optional[int] = Field(None, ge=100, le=10000)
    avoid_hazards: Optional[bool] = None
    notification_enabled: Optional[bool] = None
    language: Optional[str] = Field(None, min_length=1, max_length=20)
    theme: Optional[str] = Field(None, min_length=1, max_length=50)
    custom_preferences: Optional[Dict[str, Any]] = None

    @field_validator("mobility_type", "language", "theme", mode="before")
    @classmethod
    def _strip(cls, v: object) -> object:
        return v.strip() if isinstance(v, str) else v
