"""
Community report router - persisted in the JSON store.
"""
from typing import Optional

from fastapi import APIRouter, Query

from app.core.exceptions import NotFoundException
from app.schemas.community import (
    CommunityReport,
    ReportCreate,
    ReportStatus,
    ReportStatusUpdate,
    ReportsResponse,
    Severity,
)
from app.store import get_store, new_id, now_iso, record_history

router = APIRouter()


@router.post("/report", response_model=CommunityReport, status_code=201)
async def create_report(report_data: ReportCreate):
    """Create and persist a community hazard report."""
    store = get_store()
    now = now_iso()
    report = {
        "id": new_id("report"),
        "user_id": report_data.user_id or "anonymous",
        "username": report_data.username,
        "location": report_data.location.model_dump(),
        "hazard_type": report_data.hazard_type,
        "description": report_data.description,
        "severity": report_data.severity,
        "images": report_data.images,
        "status": "pending",
        "upvotes": 0,
        "verified": False,
        "created_at": now,
        "updated_at": now,
    }
    with store.transaction() as data:
        data["reports"].append(report)
        record_history(
            data,
            "report_created",
            f"Hazard reported: {report['hazard_type']} ({report['severity']})",
            {"report_id": report["id"], "hazard_type": report["hazard_type"],
             "severity": report["severity"]},
            user_id=report["user_id"],
        )
    return report


@router.get("/reports", response_model=ReportsResponse)
async def get_reports(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    status: Optional[ReportStatus] = Query(None),
    hazard_type: Optional[str] = Query(None),
    hazard: Optional[str] = Query(None, description="Alias for hazard_type"),
    severity: Optional[Severity] = Query(None),
):
    """List stored reports, newest first, with filters and pagination."""
    reports = get_store().snapshot()["reports"]
    wanted_hazard = hazard_type or hazard
    if status:
        reports = [r for r in reports if r.get("status") == status]
    if wanted_hazard:
        reports = [r for r in reports if r.get("hazard_type") == wanted_hazard]
    if severity:
        reports = [r for r in reports if r.get("severity") == severity]
    reports.sort(key=lambda r: r.get("created_at", ""), reverse=True)
    total = len(reports)
    start = (page - 1) * page_size
    return {
        "reports": reports[start:start + page_size],
        "total": total,
        "page": page,
        "page_size": page_size,
    }


@router.post("/reports/{report_id}/upvote", response_model=CommunityReport)
async def upvote_report(report_id: str):
    """Increment a report's upvote count.

    Note: there is no auth yet, so upvotes are not deduplicated per user.
    """
    store = get_store()
    with store.transaction() as data:
        for report in data["reports"]:
            if report["id"] == report_id:
                report["upvotes"] = int(report.get("upvotes", 0)) + 1
                report["updated_at"] = now_iso()
                record_history(
                    data,
                    "report_upvoted",
                    f"Report upvoted: {report['hazard_type']}",
                    {"report_id": report_id, "upvotes": report["upvotes"]},
                )
                return dict(report)
    raise NotFoundException(f"Report {report_id} not found")


@router.patch("/reports/{report_id}/status", response_model=CommunityReport)
async def update_report_status(report_id: str, update: ReportStatusUpdate):
    """Change a report's status (pending/verified/resolved/rejected)."""
    store = get_store()
    with store.transaction() as data:
        for report in data["reports"]:
            if report["id"] == report_id:
                report["status"] = update.status
                report["verified"] = update.status == "verified"
                report["updated_at"] = now_iso()
                record_history(
                    data,
                    "report_status_changed",
                    f"Report {report['hazard_type']} marked {update.status}",
                    {"report_id": report_id, "status": update.status},
                )
                return dict(report)
    raise NotFoundException(f"Report {report_id} not found")
