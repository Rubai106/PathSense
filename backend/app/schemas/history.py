"""
History related Pydantic schemas.
"""
from datetime import datetime
from typing import Any, Dict, List

from pydantic import BaseModel, Field


class HistoryItem(BaseModel):
    """Schema for a history item."""

    id: str = Field(..., description="History item ID")
    user_id: str = Field(..., description="User ID")
    action_type: str = Field(..., description="Type of action")
    description: str = Field(..., description="Action description")
    metadata: Dict[str, Any] = Field(default_factory=dict, description="Additional metadata")
    created_at: datetime = Field(..., description="Creation timestamp")


class HistoryResponse(BaseModel):
    """Paginated history list."""

    history: List[HistoryItem]
    total: int
    page: int
    page_size: int
