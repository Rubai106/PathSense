"""
CORS middleware configuration.

Configures Cross-Origin Resource Sharing for the application.
"""
from fastapi.middleware.cors import CORSMiddleware
from app.config.settings import settings


def setup_cors(app) -> None:
    """
    Setup CORS middleware for the application.

    Args:
        app: FastAPI application instance
    """
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
