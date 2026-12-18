"""
Health check router - probes the real store and provider configuration.
"""
from fastapi import APIRouter
from fastapi.responses import JSONResponse

from app.config.settings import settings
from app.services.ai.vision import vision_configured
from app.store import get_store

router = APIRouter()


@router.get("/health")
async def health_check():
    """Health status with a real store probe.

    status is "healthy" when the store loads, "degraded" (HTTP 503) when
    it does not.  Vision/routing configuration is reported, not assumed.
    """
    try:
        store_info = get_store().check()
        store_ok = True
    except Exception as exc:  # pragma: no cover - defensive
        store_info = {"error": str(exc)}
        store_ok = False

    body = {
        "status": "healthy" if store_ok else "degraded",
        "service": settings.app_name,
        "version": settings.app_version,
        "environment": settings.environment,
        "checks": {
            "store": {"ok": store_ok, **store_info},
            "vision_provider_configured": vision_configured(),
            "routing": "osrm_foot (public OSRM, straight-line fallback)",
        },
    }
    return JSONResponse(status_code=200 if store_ok else 503, content=body)


@router.get("/version")
async def get_version():
    """Application version information."""
    return {
        "name": settings.app_name,
        "version": settings.app_version,
        "environment": settings.environment,
        "debug": settings.debug,
    }
