"""
Report router.
"""
from fastapi import APIRouter
from app.schemas.community import ReportCreate

router = APIRouter()


@router.post("/report")
async def create_report(report_data: ReportCreate):
    """
    Create a new community report.

    Args:
        report_data: Report creation data

    Returns:
        Mock report response
    """
    return {
        "id": "mock-report-123",
        "user_id": "mock-user-123",
        "location": report_data.location,
        "hazard_type": report_data.hazard_type,
        "description": report_data.description,
        "severity": report_data.severity,
        "images": report_data.images,
        "status": "pending",
        "upvotes": 0,
        "verified": False,
        "created_at": "2024-01-15T10:30:00Z",
        "updated_at": "2024-01-15T10:30:00Z",
    }


@router.get("/reports")
async def get_reports():
    """
    Get all community reports.

    Returns:
        Mock reports list
    """
    return {
        "reports": [
            {
                "id": "mock-report-1",
                "user_id": "mock-user-1",
                "location": {"lat": 40.7128, "lng": -74.0060},
                "hazard_type": "sidewalk_damage",
                "description": "Cracked sidewalk near intersection",
                "severity": "medium",
                "images": [],
                "status": "pending",
                "upvotes": 5,
                "verified": False,
                "created_at": "2024-01-15T09:00:00Z",
                "updated_at": "2024-01-15T09:00:00Z",
            },
            {
                "id": "mock-report-2",
                "user_id": "mock-user-2",
                "location": {"lat": 40.7138, "lng": -74.0070},
                "hazard_type": "poor_lighting",
                "description": "Street light not working",
                "severity": "high",
                "images": [],
                "status": "verified",
                "upvotes": 12,
                "verified": True,
                "created_at": "2024-01-14T15:30:00Z",
                "updated_at": "2024-01-15T08:00:00Z",
            },
        ],
        "total": 2,
        "page": 1,
        "page_size": 10,
    }
