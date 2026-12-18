"""
History router - real actions recorded in the JSON store.
"""
from typing import Optional

from fastapi import APIRouter, Query

from app.schemas.history import HistoryResponse
from app.store import get_store

router = APIRouter()


@router.get("/history", response_model=HistoryResponse)
async def get_history(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    action_type: Optional[str] = Query(None),
):
    """Recorded actions, newest first, paginated."""
    history = get_store().snapshot()["history"]
    if action_type:
        history = [h for h in history if h.get("action_type") == action_type]
    history.sort(key=lambda h: h.get("created_at", ""), reverse=True)
    total = len(history)
    start = (page - 1) * page_size
    return {
        "history": history[start:start + page_size],
        "total": total,
        "page": page,
        "page_size": page_size,
    }
