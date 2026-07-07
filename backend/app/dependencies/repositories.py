"""
Repository dependency injection.

Provides repository instances for dependency injection.
"""
from sqlalchemy.orm import Session
from app.dependencies.database import get_db
from app.repositories.user_repository import UserRepository
from app.repositories.route_repository import RouteRepository
from app.repositories.report_repository import ReportRepository
from app.repositories.settings_repository import SettingsRepository
from app.repositories.history_repository import HistoryRepository


def get_user_repository(db: Session = next(get_db())) -> UserRepository:
    """
    Get user repository instance.

    Args:
        db: Database session

    Returns:
        UserRepository instance
    """
    return UserRepository(db)


def get_route_repository(db: Session = next(get_db())) -> RouteRepository:
    """
    Get route repository instance.

    Args:
        db: Database session

    Returns:
        RouteRepository instance
    """
    return RouteRepository(db)


def get_report_repository(db: Session = next(get_db())) -> ReportRepository:
    """
    Get report repository instance.

    Args:
        db: Database session

    Returns:
        ReportRepository instance
    """
    return ReportRepository(db)


def get_settings_repository(db: Session = next(get_db())) -> SettingsRepository:
    """
    Get settings repository instance.

    Args:
        db: Database session

    Returns:
        SettingsRepository instance
    """
    return SettingsRepository(db)


def get_history_repository(db: Session = next(get_db())) -> HistoryRepository:
    """
    Get history repository instance.

    Args:
        db: Database session

    Returns:
        HistoryRepository instance
    """
    return HistoryRepository(db)
