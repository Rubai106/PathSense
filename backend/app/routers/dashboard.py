"""
Dashboard router.
"""
from fastapi import APIRouter

router = APIRouter()


@router.get("/dashboard")
async def get_dashboard():
    """
    Get dashboard metrics.

    Returns:
        Mock dashboard metrics
    """
    return {
        "total_routes": 42,
        "total_reports": 128,
        "pending_reports": 15,
        "average_accessibility_score": 78.5,
        "recent_activity": [
            {"id": "1", "type": "route_created", "description": "New route created", "timestamp": "2024-01-15T10:30:00Z"},
            {"id": "2", "type": "report_submitted", "description": "Hazard reported", "timestamp": "2024-01-15T09:45:00Z"},
            {"id": "3", "type": "analysis_completed", "description": "Accessibility analysis completed", "timestamp": "2024-01-15T08:15:00Z"},
        ],
        "hazard_distribution": {
            "sidewalk_damage": 45,
            "poor_lighting": 32,
            "missing_ramp": 28,
            "uneven_surface": 23,
        },
        "weekly_stats": {
            "routes_created": 12,
            "reports_submitted": 35,
            "analyses_completed": 28,
        },
    }
