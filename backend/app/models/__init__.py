"""
SQLAlchemy models.
"""
from app.models.user import User
from app.models.analysis_history import AnalysisHistory
from app.models.saved_routes import SavedRoute
from app.models.community_reports import CommunityReport
from app.models.favorites import Favorite
from app.models.user_settings import UserSettings

__all__ = [
    "User",
    "AnalysisHistory",
    "SavedRoute",
    "CommunityReport",
    "Favorite",
    "UserSettings",
]
