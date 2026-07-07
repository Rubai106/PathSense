"""
History router.
"""
from fastapi import APIRouter

router = APIRouter()


@router.get("/history")
async def get_history():
    """
    Get user history.

    Returns:
        Mock user history
    """
    return {
        "history": [
            {
                "id": "history-1",
                "user_id": "mock-user-123",
                "action_type": "route_created",
                "description": "Created route from Home to Office",
                "metadata": {"route_id": "route-123", "distance": 1250},
                "created_at": "2024-01-15T10:30:00Z",
            },
            {
                "id": "history-2",
                "user_id": "mock-user-123",
                "action_type": "analysis_completed",
                "description": "Completed accessibility analysis for route",
                "metadata": {"analysis_id": "analysis-456", "score": 85},
                "created_at": "2024-01-15T09:45:00Z",
            },
            {
                "id": "history-3",
                "user_id": "mock-user-123",
                "action_type": "report_submitted",
                "description": "Submitted hazard report",
                "metadata": {"report_id": "report-789", "hazard_type": "sidewalk_damage"},
                "created_at": "2024-01-14T16:20:00Z",
            },
        ],
        "total": 3,
        "page": 1,
        "page_size": 10,
    }
