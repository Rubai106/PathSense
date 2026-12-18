"""
Route router.

POST /route/plan  - real OSRM walking routes (see services/route_planning)
POST /route       - save a route (straight-line geometry between the given
                    points, scored against stored hazard reports)
GET  /routes      - saved/planned routes, newest first, paginated
"""
from typing import Any, Dict, List, Tuple

from fastapi import APIRouter, Query

from app.core.exceptions import BadRequestException
from app.schemas.route import Route, RouteCreate, RoutePlanRequest, RoutePlanResponse
from app.services.route_planning import (
    WALKING_SPEED_MPS,
    accessibility_score,
    hazards_near_route,
    haversine_m,
    plan_routes,
)
from app.store import ROUTES_CAP, get_store, new_id, now_iso, record_history

router = APIRouter()


def _lng_lat(point: Dict[str, Any], field: str) -> List[float]:
    try:
        lat = float(point["lat"])
        lng = float(point["lng"])
    except (KeyError, TypeError, ValueError):
        raise BadRequestException(f"{field} must contain numeric lat and lng")
    if not -90 <= lat <= 90 or not -180 <= lng <= 180:
        raise BadRequestException(f"{field} coordinates out of range")
    return [lng, lat]


@router.post("/route", response_model=Route, status_code=201)
async def create_route(route_data: RouteCreate):
    """Save a route. Geometry is the straight line origin -> waypoints ->
    destination; distance/duration/score are computed from it and from
    stored hazard reports near that line."""
    points = [_lng_lat(route_data.origin, "origin")]
    points += [_lng_lat(wp, "waypoint") for wp in route_data.waypoints]
    points.append(_lng_lat(route_data.destination, "destination"))
    distance = sum(haversine_m(points[i], points[i + 1]) for i in range(len(points) - 1))

    store = get_store()
    now = now_iso()
    with store.transaction() as data:
        hazards = hazards_near_route(points, data["reports"])
        route = {
            "id": new_id("route"),
            "user_id": route_data.user_id or "anonymous",
            "name": route_data.name,
            "origin": route_data.origin,
            "destination": route_data.destination,
            "waypoints": route_data.waypoints,
            "distance": round(distance, 1),
            "duration": int(distance / WALKING_SPEED_MPS) if distance else 0,
            "geometry": points,
            "accessibility_score": float(accessibility_score(hazards)),
            "is_favorite": False,
            "created_at": now,
            "updated_at": now,
            "source": "saved",
        }
        data["routes"].append(route)
        data["routes"] = data["routes"][-ROUTES_CAP:]
        record_history(
            data,
            "route_created",
            f"Route saved: {route_data.name}",
            {"route_id": route["id"], "distance": route["distance"]},
            user_id=route["user_id"],
        )
        return {k: v for k, v in route.items() if k != "source"}


@router.get("/routes")
async def get_routes(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
):
    """Saved and planned routes, newest first."""
    routes = get_store().snapshot()["routes"]
    routes.sort(key=lambda r: r.get("created_at", ""), reverse=True)
    total = len(routes)
    start = (page - 1) * page_size
    return {
        "routes": routes[start:start + page_size],
        "total": total,
        "page": page,
        "page_size": page_size,
    }


@router.post("/route/plan", response_model=RoutePlanResponse)
async def plan_route(request: RoutePlanRequest):
    """Plan walking routes with accessibility scoring.

    Geometry/steps come from a public OSRM server; if unreachable, a
    clearly labelled straight-line estimate is returned instead.
    Hazards are stored reports within 150 m of each route.
    """
    store = get_store()
    reports = store.snapshot()["reports"]
    routes, source, warning = await plan_routes(request, reports)

    best = routes[0]
    now = now_iso()
    with store.transaction() as data:
        data["routes"].append(
            {
                "id": best.id,
                "user_id": "anonymous",
                "name": best.name,
                "origin": {"lng": request.origin[0], "lat": request.origin[1]},
                "destination": {"lng": request.destination[0], "lat": request.destination[1]},
                "waypoints": [],
                "distance": best.distance,
                "duration": best.duration,
                "geometry": best.geometry,
                "accessibility_score": float(best.accessibility_score),
                "is_favorite": False,
                "created_at": now,
                "updated_at": now,
                "source": source,
                "alternatives": len(routes) - 1,
                "mobility_type": request.mobility_type,
            }
        )
        data["routes"] = data["routes"][-ROUTES_CAP:]
        record_history(
            data,
            "route_planned",
            f"Route planned ({source}): {best.distance:.0f} m, "
            f"accessibility score {best.accessibility_score}",
            {
                "route_id": best.id,
                "source": source,
                "is_fallback": best.is_fallback,
                "distance": best.distance,
                "accessibility_score": best.accessibility_score,
                "hazards": len(best.hazards),
                "alternatives": len(routes) - 1,
            },
        )
    return {"routes": routes, "source": source, "warning": warning}
