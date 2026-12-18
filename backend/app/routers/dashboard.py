"""
Dashboard router - metrics computed from the store (zeros when empty).
"""
from fastapi import APIRouter

from app.services.stats_service import dashboard_metrics
from app.store import get_store

router = APIRouter()


@router.get("/dashboard")
async def get_dashboard():
    """Dashboard metrics from stored reports, routes and history."""
    return dashboard_metrics(get_store().snapshot())
