"""
History related Pydantic schemas.
"""
from datetime import datetime
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any


class HistoryItem(BaseModel):
    """Schema for a history item."""

    id: str = Field(..., description="History item ID")
    user_id: str = Field(..., description="User ID")
    action_type: str = Field(..., description="Type of action")
    description: str = Field(..., description="Action description")
    metadata: Dict[str, Any] = Field(default_factory=dict, description="Additional metadata")
    created_at: datetime = Field(default_factory=datetime.utcnow, description="Creation timestamp")

    class Config:
        from_attributes = True
