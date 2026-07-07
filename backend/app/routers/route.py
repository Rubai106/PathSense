"""
Route router.
"""
from fastapi import APIRouter
from app.schemas.route import RouteCreate, RoutePlanRequest, RoutePlanResponse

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


@router.post("/route/plan", response_model=RoutePlanResponse)
async def plan_route(request: RoutePlanRequest):
    """
    Plan a route with accessibility scoring.

    Args:
        request: Route planning request

    Returns:
        Route plan response with multiple route options
    """
    # Mock route geometry (GeoJSON LineString coordinates)
    mock_geometry = [
        [-73.9851, 40.7484],
        [-73.9840, 40.7490],
        [-73.9830, 40.7500],
        [-73.9820, 40.7510],
    ]

    return {
        "routes": [
            {
                "id": "route-1",
                "name": "Recommended",
                "geometry": mock_geometry,
                "distance": 1400,
                "duration": 1080,
                "accessibility_score": 89,
                "hazards": [
                    {
                        "id": "hazard-1",
                        "type": "sidewalk_damage",
                        "location": [-73.9845, 40.7487],
                        "severity": "medium",
                        "description": "Cracked sidewalk",
                    },
                ],
                "positive_features": [
                    {
                        "id": "feature-1",
                        "type": "ramp",
                        "location": [-73.9835, 40.7495],
                        "description": "Wheelchair accessible ramp",
                    },
                ],
                "steps": [
                    {
                        "instruction": "Head north on 5th Ave",
                        "distance": 300,
                        "duration": 180,
                    },
                    {
                        "instruction": "Turn right onto 42nd St",
                        "distance": 500,
                        "duration": 300,
                    },
                    {
                        "instruction": "Arrive at destination",
                        "distance": 600,
                        "duration": 600,
                    },
                ],
            },
            {
                "id": "route-2",
                "name": "Shortest",
                "geometry": mock_geometry,
                "distance": 1200,
                "duration": 900,
                "accessibility_score": 71,
                "hazards": [
                    {
                        "id": "hazard-2",
                        "type": "missing_ramp",
                        "location": [-73.9840, 40.7492],
                        "severity": "high",
                        "description": "No ramp at intersection",
                    },
                ],
                "positive_features": [],
                "steps": [
                    {
                        "instruction": "Head north on Broadway",
                        "distance": 400,
                        "duration": 240,
                    },
                    {
                        "instruction": "Turn left onto 42nd St",
                        "distance": 800,
                        "duration": 660,
                    },
                ],
            },
        ],
    }
