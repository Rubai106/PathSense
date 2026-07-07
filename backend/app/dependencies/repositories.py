"""
Repository dependency injection.

Provides repository instances for dependency injection.
"""
from app.repositories.user_repository import UserRepository
from app.repositories.route_repository import RouteRepository
from app.repositories.report_repository import ReportRepository
from app.repositories.settings_repository import SettingsRepository
from app.repositories.history_repository import HistoryRepository


def get_user_repository() -> UserRepository:
    """
    Get user repository instance.

    Returns:
        UserRepository instance
    """
    return UserRepository()


def get_route_repository() -> RouteRepository:
    """
    Get route repository instance.

    Returns:
        RouteRepository instance
    """
    return RouteRepository()


def get_report_repository() -> ReportRepository:
    """
    Get report repository instance.

    Returns:
        ReportRepository instance
    """
    return ReportRepository()


def get_settings_repository() -> SettingsRepository:
    """
    Get settings repository instance.

    Returns:
        SettingsRepository instance
    """
    return SettingsRepository()


def get_history_repository() -> HistoryRepository:
    """
    Get history repository instance.

    Returns:
        HistoryRepository instance
    """
    return HistoryRepository()
