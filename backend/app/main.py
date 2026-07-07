"""
Main application entry point for PathSense Backend API.

FastAPI application with clean architecture.
"""
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.responses import JSONResponse

from app.config.settings import settings
from app.core.logging import setup_logging, get_logger
from app.middleware.cors import setup_cors
from app.middleware.logging import LoggingMiddleware
from app.middleware.exception_handlers import (
    pathsense_exception_handler,
    not_found_exception_handler,
    bad_request_exception_handler,
    unauthorized_exception_handler,
    forbidden_exception_handler,
    conflict_exception_handler,
    internal_server_exception_handler,
    service_unavailable_exception_handler,
)
from app.core.exceptions import (
    PathSenseException,
    NotFoundException,
    BadRequestException,
    UnauthorizedException,
    ForbiddenException,
    ConflictException,
    InternalServerException,
    ServiceUnavailableException,
)

# Import routers
from app.routers import health, dashboard, analyze, route, report, community, history
from app.routers import settings as settings_router

# Setup logging
setup_logging()
logger = get_logger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Application lifespan manager.

    Handles startup and shutdown events.
    """
    # Startup
    logger.info(f"Starting {settings.app_name} v{settings.app_version}")
    logger.info(f"Environment: {settings.environment}")
    logger.info(f"Debug mode: {settings.debug}")
    yield
    # Shutdown
    logger.info(f"Shutting down {settings.app_name}")


# Create FastAPI application
app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description="PathSense Backend API - Accessibility-focused routing and community reporting",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
    lifespan=lifespan,
)

# Setup CORS
setup_cors(app)

# Add logging middleware
app.add_middleware(LoggingMiddleware)

# Register exception handlers
app.add_exception_handler(PathSenseException, pathsense_exception_handler)
app.add_exception_handler(NotFoundException, not_found_exception_handler)
app.add_exception_handler(BadRequestException, bad_request_exception_handler)
app.add_exception_handler(UnauthorizedException, unauthorized_exception_handler)
app.add_exception_handler(ForbiddenException, forbidden_exception_handler)
app.add_exception_handler(ConflictException, conflict_exception_handler)
app.add_exception_handler(InternalServerException, internal_server_exception_handler)
app.add_exception_handler(ServiceUnavailableException, service_unavailable_exception_handler)


# Root endpoint
@app.get("/")
async def root():
    """
    Root endpoint.

    Returns:
        Basic API information
    """
    return {
        "name": settings.app_name,
        "version": settings.app_version,
        "status": "running",
        "docs": "/api/docs",
    }


# Include routers
app.include_router(health.router, tags=["Health"])
app.include_router(dashboard.router, tags=["Dashboard"])
app.include_router(analyze.router, tags=["Analysis"])
app.include_router(route.router, tags=["Route"])
app.include_router(report.router, tags=["Report"])
app.include_router(community.router, tags=["Community"])
app.include_router(settings_router.router, tags=["Settings"])
app.include_router(history.router, tags=["History"])


# Global exception handler for unhandled exceptions
@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    """
    Global exception handler for unhandled exceptions.

    Args:
        request: FastAPI request
        exc: Unhandled exception

    Returns:
        JSON response with error details
    """
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={
            "error": {
                "type": "InternalServerError",
                "message": "An unexpected error occurred",
                "details": str(exc) if settings.debug else None,
            }
        },
    )


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "app.main:app",
        host=settings.host,
        port=settings.port,
        reload=settings.debug,
        log_level=settings.log_level.lower(),
    )
