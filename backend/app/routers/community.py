"""
Community router - aggregates computed from the store (zeros when empty).
"""
from fastapi import APIRouter

from app.services.stats_service import community_data
from app.store import get_store

router = APIRouter()


@router.get("/community")
async def get_community():
    """Community aggregates from stored reports and history."""
    return community_data(get_store().snapshot())
