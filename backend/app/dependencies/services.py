"""
Service dependency injection.

Provides service instances for dependency injection.
"""
from app.services.user_service import UserService
from app.services.route_service import RouteService
from app.services.accessibility_service import AccessibilityService
from app.services.community_service import CommunityService
from app.services.dashboard_service import DashboardService
from app.services.settings_service import SettingsService
from app.services.history_service import HistoryService
from app.dependencies.repositories import (
    get_user_repository,
    get_route_repository,
    get_report_repository,
    get_settings_repository,
    get_history_repository,
)


def get_user_service() -> UserService:
    """
    Get user service instance.

    Returns:
        UserService instance
    """
    return UserService(user_repository=get_user_repository())


def get_route_service() -> RouteService:
    """
    Get route service instance.

    Returns:
        RouteService instance
    """
    return RouteService(route_repository=get_route_repository())


def get_accessibility_service() -> AccessibilityService:
    """
    Get accessibility service instance.

    Returns:
        AccessibilityService instance
    """
    return AccessibilityService()


def get_community_service() -> CommunityService:
    """
    Get community service instance.

    Returns:
        CommunityService instance
    """
    return CommunityService(report_repository=get_report_repository())


def get_dashboard_service() -> DashboardService:
    """
    Get dashboard service instance.

    Returns:
        DashboardService instance
    """
    return DashboardService()


def get_settings_service() -> SettingsService:
    """
    Get settings service instance.

    Returns:
        SettingsService instance
    """
    return SettingsService(settings_repository=get_settings_repository())


def get_history_service() -> HistoryService:
    """
    Get history service instance.

    Returns:
        HistoryService instance
    """
    return HistoryService(history_repository=get_history_repository())
