"""
Route router.
"""
from fastapi import APIRouter
from app.schemas.route import RouteCreate

router = APIRouter()


@router.post("/route")
async def create_route(route_data: RouteCreate):
    """
    Create a new route.

    Args:
        route_data: Route creation data

    Returns:
        Mock route response
    """
    return {
        "id": "mock-route-123",
        "user_id": "mock-user-123",
        "name": route_data.name,
        "origin": route_data.origin,
        "destination": route_data.destination,
        "waypoints": route_data.waypoints,
        "distance": 1250.5,
        "duration": 900,
        "geometry": [],
        "accessibility_score": 85.0,
        "is_favorite": False,
        "created_at": "2024-01-15T10:30:00Z",
        "updated_at": "2024-01-15T10:30:00Z",
    }
