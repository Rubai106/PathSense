"""
Smoke tests for the PathSense backend.

Run from backend/:
    pip install -r requirements.txt -r requirements-dev.txt
    python -m pytest tests/ -q

Each test gets an isolated temp data dir via PATHSENSE_DATA_DIR, so the
real backend/data/store.json is never touched.  Routing tests force the
OSRM endpoint to an unreachable address to exercise the labelled
straight-line fallback deterministically; OSRM response parsing is
covered as a pure function.
"""
import os
import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.config.settings import settings  # noqa: E402
from app.main import app  # noqa: E402
from app.services.route_planning import parse_osrm_routes  # noqa: E402

REPORT = {
    "location": {"lat": 23.8103, "lng": 90.4125},
    "hazard_type": "sidewalk_damage",
    "description": "Cracked sidewalk blocking the path",
    "severity": "high",
    "user_id": "user-1",
    "username": "walker_one",
}


@pytest.fixture()
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("PATHSENSE_DATA_DIR", str(tmp_path))
    monkeypatch.setattr(settings, "fireworks_api_key", "")
    # Unreachable routing endpoint -> deterministic fallback in tests.
    monkeypatch.setenv("OSRM_BASE_URL", "http://127.0.0.1:9/route/v1/driving")
    monkeypatch.setenv("OSRM_TIMEOUT_SECONDS", "2")
    with TestClient(app) as test_client:
        yield test_client


def test_health_and_empty_dashboard_community(client):
    health = client.get("/health")
    assert health.status_code == 200
    body = health.json()
    assert body["status"] == "healthy"
    assert body["checks"]["store"]["ok"] is True
    assert body["checks"]["store"]["reports"] == 0
    assert body["checks"]["vision_provider_configured"] is False

    dashboard = client.get("/dashboard").json()
    assert dashboard["total_reports"] == 0
    assert dashboard["total_routes"] == 0
    assert dashboard["pending_reports"] == 0
    assert dashboard["average_accessibility_score"] == 0.0
    assert dashboard["recent_activity"] == []
    assert dashboard["hazard_distribution"] == {}

    community = client.get("/community").json()
    assert community == {
        "total_members": 0,
        "active_reports": 0,
        "verified_reports": 0,
        "top_contributors": [],
        "recent_activity": [],
    }
    assert client.get("/reports").json()["total"] == 0
    assert client.get("/history").json()["total"] == 0


def test_report_crud_filters_upvote_status(client):
    created = client.post("/report", json=REPORT)
    assert created.status_code == 201
    report = created.json()
    assert report["status"] == "pending"
    assert report["upvotes"] == 0
    assert report["verified"] is False

    second = client.post("/report", json={**REPORT, "hazard_type": "poor_lighting",
                                           "severity": "low", "user_id": "user-2",
                                           "username": "walker_two"})
    assert second.status_code == 201

    listing = client.get("/reports").json()
    assert listing["total"] == 2
    assert client.get("/reports", params={"hazard_type": "poor_lighting"}).json()["total"] == 1
    assert client.get("/reports", params={"hazard": "sidewalk_damage"}).json()["total"] == 1
    assert client.get("/reports", params={"status": "verified"}).json()["total"] == 0
    page = client.get("/reports", params={"page": 2, "page_size": 1}).json()
    assert page["total"] == 2 and len(page["reports"]) == 1

    upvoted = client.post(f"/reports/{report['id']}/upvote")
    assert upvoted.status_code == 200
    assert upvoted.json()["upvotes"] == 1

    patched = client.patch(f"/reports/{report['id']}/status", json={"status": "verified"})
    assert patched.status_code == 200
    assert patched.json()["verified"] is True
    assert client.get("/reports", params={"status": "verified"}).json()["total"] == 1

    assert client.post("/reports/nope/upvote").status_code == 404
    assert client.patch("/reports/nope/status", json={"status": "verified"}).status_code == 404
    assert client.patch(f"/reports/{report['id']}/status",
                        json={"status": "bogus"}).status_code == 422


def test_report_validation(client):
    bad_lat = {**REPORT, "location": {"lat": 999, "lng": 90.4}}
    assert client.post("/report", json=bad_lat).status_code == 422
    bad_lng = {**REPORT, "location": {"lat": 23.8, "lng": -999}}
    assert client.post("/report", json=bad_lng).status_code == 422
    assert client.post("/report", json={**REPORT, "severity": "extreme"}).status_code == 422
    assert client.post("/report", json={**REPORT, "description": ""}).status_code == 422


def test_settings_defaults_and_persistence(client, tmp_path):
    defaults = client.get("/settings").json()
    assert defaults["mobility_type"] == "walking"
    assert defaults["preferred_radius"] == 1000

    updated = client.put("/settings", json={"mobility_type": "wheelchair", "theme": "dark"})
    assert updated.status_code == 200
    assert updated.json()["mobility_type"] == "wheelchair"
    assert updated.json()["theme"] == "dark"
    assert updated.json()["preferred_radius"] == 1000  # untouched field kept

    assert client.get("/settings").json()["theme"] == "dark"
    assert (tmp_path / "store.json").exists()
    assert client.put("/settings", json={"preferred_radius": 5}).status_code == 422


def test_persistence_across_clients(client, tmp_path):
    client.post("/report", json=REPORT)
    # A fresh client against the same data dir sees the stored report.
    with TestClient(app) as again:
        assert again.get("/reports").json()["total"] == 1
        assert again.get("/dashboard").json()["total_reports"] == 1


def test_dashboard_community_history_from_real_actions(client):
    report = client.post("/report", json=REPORT).json()
    client.post(f"/reports/{report['id']}/upvote")
    client.patch(f"/reports/{report['id']}/status", json={"status": "verified"})

    dashboard = client.get("/dashboard").json()
    assert dashboard["total_reports"] == 1
    assert dashboard["pending_reports"] == 0
    assert dashboard["hazard_distribution"] == {"sidewalk_damage": 1}
    assert dashboard["weekly_stats"]["reports_submitted"] == 1
    assert len(dashboard["recent_activity"]) == 3

    community = client.get("/community").json()
    assert community["total_members"] == 1
    assert community["active_reports"] == 1
    assert community["verified_reports"] == 1
    assert community["top_contributors"] == [
        {"user_id": "user-1", "username": "walker_one", "reports_count": 1}
    ]

    history = client.get("/history").json()
    assert history["total"] == 3
    actions = [h["action_type"] for h in history["history"]]
    assert actions == ["report_status_changed", "report_upvoted", "report_created"]
    filtered = client.get("/history", params={"action_type": "report_upvoted"}).json()
    assert filtered["total"] == 1


def test_route_plan_fallback_is_labelled_and_scored(client):
    # High-severity report on the straight line between origin/destination.
    client.post("/report", json=REPORT)
    response = client.post("/route/plan", json={
        "origin": [90.4125, 23.8103],
        "destination": [90.4225, 23.8203],
        "mobility_type": "wheelchair",
        "avoid_hazards": True,
    })
    assert response.status_code == 200
    body = response.json()
    assert body["source"] == "straight_line_fallback"
    assert body["warning"]
    route = body["routes"][0]
    assert route["is_fallback"] is True
    assert route["source"] == "straight_line_fallback"
    assert route["geometry"] == [[90.4125, 23.8103], [90.4225, 23.8203]]
    assert route["distance"] > 1000
    assert len(route["hazards"]) == 1
    assert route["hazards"][0]["severity"] == "high"
    assert route["accessibility_score"] == 80  # 100 - 20 (high)
    assert route["positive_features"] == []

    # Plan is recorded in history and counted on the dashboard.
    history = client.get("/history", params={"action_type": "route_planned"}).json()
    assert history["total"] == 1
    dashboard = client.get("/dashboard").json()
    assert dashboard["total_routes"] == 1
    assert dashboard["average_accessibility_score"] == 80.0

    bad = client.post("/route/plan", json={"origin": [999, 23.8],
                                            "destination": [90.4, 23.8]})
    assert bad.status_code == 422


def test_parse_osrm_routes_walking():
    payload = {
        "code": "Ok",
        "routes": [{
            "distance": 500.0,
            "duration": 360.0,
            "geometry": {"coordinates": [[90.4125, 23.8103], [90.4175, 23.8153]]},
            "legs": [{"steps": [
                {"distance": 200.0, "duration": 144.0, "name": "Lane 11",
                 "maneuver": {"type": "depart", "bearing_after": 45}},
                {"distance": 300.0, "duration": 216.0, "name": "Main Road",
                 "maneuver": {"type": "turn", "modifier": "left"}},
                {"distance": 0.0, "duration": 0.0, "name": "",
                 "maneuver": {"type": "arrive"}},
            ]}],
        }],
    }
    routes = parse_osrm_routes(payload, reports=[], source="osrm_foot")
    assert len(routes) == 1
    route = routes[0]
    assert route.distance == 500.0
    assert route.duration == 360
    assert route.accessibility_score == 100  # no stored hazards nearby
    assert route.is_fallback is False
    assert route.steps[0].instruction == "Head northeast on Lane 11"
    assert route.steps[1].instruction == "Turn left onto Main Road"
    assert route.steps[2].instruction == "Arrive at destination"


def test_analyze_without_key_is_honest(client):
    png = b"\x89PNG\r\n\x1a\n" + b"\x00" * 64
    response = client.post(
        "/analyze",
        files={"image": ("scene.png", png, "image/png")},
        data={"mobility_type": "wheelchair"},
    )
    assert response.status_code == 200
    body = response.json()
    assert body["success"] is False
    assert body["result"] is None
    assert "not configured" in body["error"]

    history = client.get("/history", params={"action_type": "analysis_attempted"}).json()
    assert history["total"] == 1
    assert history["history"][0]["metadata"]["success"] is False


def test_analyze_validates_type_and_size(client):
    not_image = client.post(
        "/analyze",
        files={"image": ("notes.txt", b"hello world", "text/plain")},
    )
    assert not_image.status_code == 415

    empty = client.post("/analyze", files={"image": ("x.png", b"", "image/png")})
    assert empty.status_code == 400

    big = b"\xff\xd8\xff" + b"\x00" * (10 * 1024 * 1024)
    too_big = client.post("/analyze", files={"image": ("big.jpg", big, "image/jpeg")})
    assert too_big.status_code == 413
