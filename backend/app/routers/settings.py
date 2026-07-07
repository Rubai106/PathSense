"""
Settings router.
"""
from fastapi import APIRouter

router = APIRouter()


@router.get("/settings")
async def get_settings():
    """
    Get user settings.

    Returns:
        Mock user settings
    """
    return {
        "id": "mock-settings-123",
        "user_id": "mock-user-123",
        "mobility_type": "walking",
        "preferred_radius": 1000,
        "avoid_hazards": True,
        "notification_enabled": True,
        "language": "en",
        "theme": "light",
        "custom_preferences": {
            "avoid_stairs": True,
            "prefer_elevators": True,
            "min_width": 1.2,
        },
    }
