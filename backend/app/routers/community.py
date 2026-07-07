"""
Community router.
"""
from fastapi import APIRouter

router = APIRouter()


@router.get("/community")
async def get_community():
    """
    Get community data.

    Returns:
        Mock community data
    """
    return {
        "total_members": 1523,
        "active_reports": 128,
        "verified_reports": 95,
        "top_contributors": [
            {"user_id": "user-1", "username": "accessibility_advocate", "reports_count": 45},
            {"user_id": "user-2", "username": "city_walker", "reports_count": 32},
            {"user_id": "user-3", "username": "mobility_matters", "reports_count": 28},
        ],
        "recent_activity": [
            {"type": "report", "description": "New hazard reported", "timestamp": "2024-01-15T10:00:00Z"},
            {"type": "verification", "description": "Report verified", "timestamp": "2024-01-15T09:30:00Z"},
            {"type": "upvote", "description": "Report upvoted", "timestamp": "2024-01-15T09:15:00Z"},
        ],
    }
