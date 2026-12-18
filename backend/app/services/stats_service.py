"""
Dashboard / community aggregates computed from the real store.

Empty store -> zeros and empty lists.  Nothing is invented: there are no
user accounts yet, so member/contributor counts only reflect identified
(non-anonymous) reporters seen in stored reports.
"""
from __future__ import annotations

from collections import Counter
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, List


def _parse_ts(value: str) -> datetime | None:
    try:
        return datetime.fromisoformat(value.replace("Z", "+00:00"))
    except (ValueError, AttributeError):
        return None


def _recent_activity(history: List[Dict[str, Any]], limit: int = 10) -> List[Dict[str, Any]]:
    items = sorted(history, key=lambda h: h.get("created_at", ""), reverse=True)[:limit]
    return [
        {
            "id": h["id"],
            "type": h["action_type"],
            "description": h["description"],
            "timestamp": h["created_at"],
        }
        for h in items
    ]


def dashboard_metrics(data: Dict[str, Any]) -> Dict[str, Any]:
    reports = data["reports"]
    routes = data["routes"]
    history = data["history"]

    scores = [r["accessibility_score"] for r in routes if isinstance(r.get("accessibility_score"), (int, float))]
    average_score = round(sum(scores) / len(scores), 1) if scores else 0.0

    week_ago = datetime.now(timezone.utc) - timedelta(days=7)
    weekly = {"routes_created": 0, "reports_submitted": 0, "analyses_completed": 0, "analyses_attempted": 0}
    for entry in history:
        ts = _parse_ts(entry.get("created_at", ""))
        if ts is None or ts < week_ago:
            continue
        action = entry.get("action_type")
        if action in ("route_planned", "route_created"):
            weekly["routes_created"] += 1
        elif action == "report_created":
            weekly["reports_submitted"] += 1
        elif action == "analysis_attempted":
            weekly["analyses_attempted"] += 1
            if (entry.get("metadata") or {}).get("success"):
                weekly["analyses_completed"] += 1

    return {
        "total_routes": len(routes),
        "total_reports": len(reports),
        "pending_reports": sum(1 for r in reports if r.get("status") == "pending"),
        "average_accessibility_score": average_score,
        "recent_activity": _recent_activity(history),
        "hazard_distribution": dict(Counter(r.get("hazard_type", "unknown") for r in reports)),
        "weekly_stats": weekly,
    }


def community_data(data: Dict[str, Any]) -> Dict[str, Any]:
    reports = data["reports"]
    history = data["history"]

    contributors: Dict[str, Dict[str, Any]] = {}
    for report in reports:
        user_id = report.get("user_id") or "anonymous"
        if user_id == "anonymous":
            continue
        entry = contributors.setdefault(
            user_id,
            {
                "user_id": user_id,
                "username": report.get("username") or user_id,
                "reports_count": 0,
            },
        )
        entry["reports_count"] += 1
        if report.get("username"):
            entry["username"] = report["username"]

    top = sorted(contributors.values(), key=lambda c: -c["reports_count"])[:10]
    report_activity = [
        h for h in history
        if h.get("action_type") in ("report_created", "report_upvoted", "report_status_changed")
    ]
    recent = [
        {"type": a["type"], "description": a["description"], "timestamp": a["timestamp"]}
        for a in _recent_activity(report_activity)
    ]

    return {
        "total_members": len(contributors),
        "active_reports": sum(1 for r in reports if r.get("status") in ("pending", "verified")),
        "verified_reports": sum(1 for r in reports if r.get("status") == "verified"),
        "top_contributors": top,
        "recent_activity": recent,
    }
