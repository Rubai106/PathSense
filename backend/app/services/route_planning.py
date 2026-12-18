"""
Real route planning via public OSRM servers.

Provider chain (first success wins):
  1. ``osrm_foot``  - FOSSGIS OSRM demo with a genuine walking profile
     (https://routing.openstreetmap.de/routed-foot/...).  Verified: steps
     come back with mode "walking" and walking durations.
  2. ``osrm_demo``  - the OSRM project demo server
     (https://router.project-osrm.org/route/v1/foot/...).  Verified: this
     server ignores the profile segment and returns driving routes, so
     results are labelled with a warning and durations are re-estimated
     at walking speed from distance.
  3. ``straight_line_fallback`` - no router reachable: straight-line
     geometry between origin and destination, clearly labelled
     ``is_fallback=True`` with a warning.  Never presented as routed.

Override the primary endpoint with OSRM_BASE_URL (full route-service base,
e.g. https://routing.openstreetmap.de/routed-foot/route/v1/driving) and
the per-request timeout with OSRM_TIMEOUT_SECONDS (default 6).

Accessibility score (documented formula):
    score = clamp(100 - sum(penalty[severity] for hazard near route), 0, 100)
    penalty = {low: 4, medium: 10, high: 20}
Hazards are stored community reports (status pending or verified) whose
location is within HAZARD_RADIUS_M (150 m) of the route geometry.  With no
stored reports nearby the score is 100, meaning "no known hazards", not a
surveyed guarantee.  positive_features is empty: PathSense has no data
source for ramps/features yet, so none are invented.
"""
from __future__ import annotations

import math
import os
from typing import Any, Dict, List, Optional, Sequence, Tuple

import httpx

from app.core.logging import get_logger
from app.schemas.route import PlannedRoute, RouteHazard, RoutePlanRequest, RouteStep
from app.store import new_id

logger = get_logger(__name__)

HAZARD_RADIUS_M = 150.0
SEVERITY_PENALTY = {"low": 4, "medium": 10, "high": 20}
WALKING_SPEED_MPS = 1.4
EARTH_RADIUS_M = 6_371_000.0

FOOT_BASE = "https://routing.openstreetmap.de/routed-foot/route/v1/driving"
DEMO_BASE = "https://router.project-osrm.org/route/v1/foot"


def _timeout() -> float:
    try:
        return max(1.0, float(os.environ.get("OSRM_TIMEOUT_SECONDS", "6")))
    except ValueError:
        return 6.0


def _providers() -> List[Tuple[str, str]]:
    override = os.environ.get("OSRM_BASE_URL", "").strip().rstrip("/")
    if override:
        return [("osrm_foot", override)]
    return [("osrm_foot", FOOT_BASE), ("osrm_demo", DEMO_BASE)]


# --------------------------------------------------------------------------
# Geometry helpers
# --------------------------------------------------------------------------

def haversine_m(a: Sequence[float], b: Sequence[float]) -> float:
    """Distance in meters between [lng, lat] points."""
    lng1, lat1 = math.radians(a[0]), math.radians(a[1])
    lng2, lat2 = math.radians(b[0]), math.radians(b[1])
    dlat, dlng = lat2 - lat1, lng2 - lng1
    h = math.sin(dlat / 2) ** 2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlng / 2) ** 2
    return 2 * EARTH_RADIUS_M * math.asin(math.sqrt(h))


def _point_segment_distance_m(p: Sequence[float], a: Sequence[float], b: Sequence[float]) -> float:
    """Approximate distance from point p to segment a-b (all [lng, lat]).

    Equirectangular projection around p; accurate enough at the 150 m scale.
    """
    lat0 = math.radians(p[1])
    kx = EARTH_RADIUS_M * math.cos(lat0)

    def xy(q: Sequence[float]) -> Tuple[float, float]:
        return (kx * math.radians(q[0] - p[0]), EARTH_RADIUS_M * math.radians(q[1] - p[1]))

    ax, ay = xy(a)
    bx, by = xy(b)
    dx, dy = bx - ax, by - ay
    length_sq = dx * dx + dy * dy
    if length_sq == 0:
        return math.hypot(ax, ay)
    t = max(0.0, min(1.0, -(ax * dx + ay * dy) / length_sq))
    return math.hypot(ax + t * dx, ay + t * dy)


def distance_to_geometry_m(point: Sequence[float], geometry: Sequence[Sequence[float]]) -> float:
    if not geometry:
        return float("inf")
    if len(geometry) == 1:
        return haversine_m(point, geometry[0])
    return min(
        _point_segment_distance_m(point, geometry[i], geometry[i + 1])
        for i in range(len(geometry) - 1)
    )


def hazards_near_route(
    geometry: Sequence[Sequence[float]], reports: Sequence[Dict[str, Any]]
) -> List[RouteHazard]:
    """Stored, still-active reports within HAZARD_RADIUS_M of the geometry."""
    hazards: List[RouteHazard] = []
    for report in reports:
        if report.get("status") in ("resolved", "rejected"):
            continue
        loc = report.get("location") or {}
        try:
            point = [float(loc["lng"]), float(loc["lat"])]
        except (KeyError, TypeError, ValueError):
            continue
        dist = distance_to_geometry_m(point, geometry)
        if dist <= HAZARD_RADIUS_M:
            hazards.append(
                RouteHazard(
                    id=report["id"],
                    type=report.get("hazard_type", "hazard"),
                    location=point,
                    severity=report.get("severity", "medium"),
                    description=report.get("description", ""),
                    distance_m=round(dist, 1),
                    status=report.get("status"),
                )
            )
    hazards.sort(key=lambda h: h.distance_m or 0.0)
    return hazards


def accessibility_score(hazards: Sequence[RouteHazard]) -> int:
    """100 minus per-hazard severity penalties, clamped to [0, 100]."""
    penalty = sum(SEVERITY_PENALTY.get(h.severity, 10) for h in hazards)
    return max(0, min(100, 100 - penalty))


# --------------------------------------------------------------------------
# OSRM parsing
# --------------------------------------------------------------------------

_COMPASS = ["north", "northeast", "east", "southeast", "south", "southwest", "west", "northwest"]


def _step_instruction(step: Dict[str, Any]) -> str:
    maneuver = step.get("maneuver") or {}
    mtype = maneuver.get("type", "")
    modifier = maneuver.get("modifier", "")
    name = (step.get("name") or "").strip()
    onto = f" onto {name}" if name else ""
    on = f" on {name}" if name else ""
    if mtype == "depart":
        bearing = maneuver.get("bearing_after")
        direction = ""
        if isinstance(bearing, (int, float)):
            direction = f" {_COMPASS[int((bearing % 360) / 45 + 0.5) % 8]}"
        return f"Head{direction}{on}" if (direction or name) else "Start"
    if mtype == "arrive":
        return "Arrive at destination"
    if mtype in ("turn", "end of road", "fork", "merge", "on ramp", "off ramp", "roundabout", "rotary"):
        turn = f"Turn {modifier}".strip() if modifier else "Continue"
        return f"{turn}{onto}"
    if mtype == "continue":
        return f"Continue{on}"
    if mtype == "new name":
        return f"Continue{onto}" if name else "Continue"
    return f"Continue{on}"


def parse_osrm_routes(
    payload: Dict[str, Any],
    reports: Sequence[Dict[str, Any]],
    source: str,
) -> List[PlannedRoute]:
    """Convert an OSRM route response into PlannedRoutes (pure function)."""
    routes: List[PlannedRoute] = []
    for raw in payload.get("routes") or []:
        geometry = (raw.get("geometry") or {}).get("coordinates") or []
        geometry = [[float(c[0]), float(c[1])] for c in geometry if len(c) >= 2]
        if len(geometry) < 2:
            continue
        distance = float(raw.get("distance") or 0.0)
        if source == "osrm_demo":
            # Demo server returns driving durations; re-estimate walking.
            duration = int(distance / WALKING_SPEED_MPS) if distance else 0
        else:
            duration = int(raw.get("duration") or 0)
        steps: List[RouteStep] = []
        for leg in raw.get("legs") or []:
            for step in leg.get("steps") or []:
                step_distance = float(step.get("distance") or 0.0)
                if source == "osrm_demo":
                    step_duration = int(step_distance / WALKING_SPEED_MPS) if step_distance else 0
                else:
                    step_duration = int(step.get("duration") or 0)
                steps.append(
                    RouteStep(
                        instruction=_step_instruction(step),
                        distance=step_distance,
                        duration=step_duration,
                    )
                )
        hazards = hazards_near_route(geometry, reports)
        routes.append(
            PlannedRoute(
                id=new_id("route"),
                name="Route",  # renamed after ranking
                geometry=geometry,
                distance=distance,
                duration=duration,
                accessibility_score=accessibility_score(hazards),
                hazards=hazards,
                positive_features=[],
                steps=steps,
                source=source,
                is_fallback=False,
                warning=(
                    "OSRM demo server returned a driving-profile route; "
                    "durations re-estimated at walking speed."
                    if source == "osrm_demo"
                    else None
                ),
            )
        )
    return routes


def fallback_route(
    request: RoutePlanRequest, reports: Sequence[Dict[str, Any]]
) -> PlannedRoute:
    """Straight-line estimate, explicitly labelled as a fallback."""
    geometry = [list(request.origin), list(request.destination)]
    distance = haversine_m(request.origin, request.destination)
    duration = int(distance / WALKING_SPEED_MPS) if distance else 0
    hazards = hazards_near_route(geometry, reports)
    return PlannedRoute(
        id=new_id("route"),
        name="Estimated (straight line)",
        geometry=geometry,
        distance=round(distance, 1),
        duration=duration,
        accessibility_score=accessibility_score(hazards),
        hazards=hazards,
        positive_features=[],
        steps=[
            RouteStep(
                instruction="Head straight toward destination (estimated - routing unavailable)",
                distance=round(distance, 1),
                duration=duration,
            )
        ],
        source="straight_line_fallback",
        is_fallback=True,
        warning=(
            "Routing service unreachable: this is a straight-line estimate, "
            "not a walkable route. Distance and duration are approximate."
        ),
    )


async def _fetch_osrm(base: str, request: RoutePlanRequest) -> Dict[str, Any]:
    coords = (
        f"{request.origin[0]},{request.origin[1]};"
        f"{request.destination[0]},{request.destination[1]}"
    )
    url = f"{base}/{coords}"
    params = {
        "overview": "full",
        "geometries": "geojson",
        "steps": "true",
        "alternatives": "3",
    }
    try:
        async with httpx.AsyncClient(timeout=_timeout()) as client:
            response = await client.get(url, params=params)
    except httpx.InvalidURL:
        # Some environments export NO_PROXY entries httpx cannot parse
        # (e.g. bracketed IPv6), which breaks every request.  Retry with
        # the proxy taken explicitly from the environment, ignoring
        # NO_PROXY.  The proxy value itself is never logged.
        proxy = (
            os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
            or os.environ.get("ALL_PROXY") or os.environ.get("all_proxy")
        )
        if not proxy:
            raise
        # trust_env=False also drops SSL_CERT_FILE; pass it back explicitly
        # so proxied environments with a custom CA still verify.
        verify = os.environ.get("SSL_CERT_FILE") or True
        async with httpx.AsyncClient(
            timeout=_timeout(), proxy=proxy, trust_env=False, verify=verify
        ) as client:
            response = await client.get(url, params=params)
    response.raise_for_status()
    return response.json()


async def plan_routes(
    request: RoutePlanRequest, reports: Sequence[Dict[str, Any]]
) -> Tuple[List[PlannedRoute], str, Optional[str]]:
    """Plan routes; returns (routes, source, warning)."""
    last_error: Optional[Exception] = None
    for source, base in _providers():
        try:
            payload = await _fetch_osrm(base, request)
            if payload.get("code") != "Ok":
                raise ValueError(f"OSRM code {payload.get('code')!r}: {payload.get('message', '')}")
            routes = parse_osrm_routes(payload, reports, source)
            if not routes:
                raise ValueError("OSRM returned no usable routes")
        except Exception as exc:  # network, HTTP, malformed payload
            last_error = exc
            logger.warning("Routing provider %s failed: %s", source, exc)
            continue

        if request.avoid_hazards:
            routes.sort(key=lambda r: (-r.accessibility_score, r.distance))
        else:
            routes.sort(key=lambda r: r.distance)
        for index, route in enumerate(routes):
            route.name = "Recommended" if index == 0 else f"Alternative {index}"
        warning = routes[0].warning
        return routes, source, warning

    logger.warning("All routing providers failed (%s); using straight-line fallback", last_error)
    route = fallback_route(request, reports)
    return [route], "straight_line_fallback", route.warning
