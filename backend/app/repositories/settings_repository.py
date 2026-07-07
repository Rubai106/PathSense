"""
Settings repository implementation using SQLAlchemy.
"""
from typing import Optional, List, Dict, Any
from uuid import uuid4
from sqlalchemy.orm import Session
from app.repositories.base import BaseRepository
from app.schemas.settings import UserSettings
from app.models.user_settings import UserSettings as UserSettingsModel


class SettingsRepository(BaseRepository[UserSettings]):
    """
    Repository for user settings database operations.
    """

    def __init__(self, db: Session) -> None:
        """
        Initialize the repository with a database session.
        """
        super().__init__()
        self.db = db

    async def get_by_id(self, id: str) -> Optional[UserSettings]:
        """
        Get settings by ID.
        """
        db_settings = self.db.query(UserSettingsModel).filter(UserSettingsModel.id == id).first()
        if db_settings:
            return UserSettings.model_validate(db_settings)
        return None

    async def get_by_user_id(self, user_id: str) -> Optional[UserSettings]:
        """
        Get user settings by user ID.
        """
        db_settings = self.db.query(UserSettingsModel).filter(UserSettingsModel.user_id == user_id).first()
        if db_settings:
            return UserSettings.model_validate(db_settings)
        return None

    async def get_all(
        self,
        skip: int = 0,
        limit: int = 100,
        filters: Optional[Dict[str, Any]] = None,
    ) -> List[UserSettings]:
        """
        Get all user settings.
        """
        query = self.db.query(UserSettingsModel)
        if filters:
            for key, value in filters.items():
                if hasattr(UserSettingsModel, key):
                    query = query.filter(getattr(UserSettingsModel, key) == value)
        db_settings = query.offset(skip).limit(limit).all()
        return [UserSettings.model_validate(settings) for settings in db_settings]

    async def create(self, user_id: str) -> UserSettings:
        """
        Create user settings.
        """
        db_settings = UserSettingsModel(
            id=str(uuid4()),
            user_id=user_id,
        )
        self.db.add(db_settings)
        self.db.commit()
        self.db.refresh(db_settings)
        return UserSettings.model_validate(db_settings)

    async def update(self, id: str, settings: UserSettings) -> Optional[UserSettings]:
        """
        Update user settings.
        """
        db_settings = self.db.query(UserSettingsModel).filter(UserSettingsModel.id == id).first()
        if not db_settings:
            return None
        update_data = settings.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            if hasattr(db_settings, field):
                setattr(db_settings, field, value)
        self.db.commit()
        self.db.refresh(db_settings)
        return UserSettings.model_validate(db_settings)

    async def update_by_user_id(self, user_id: str, settings_update: UserSettings) -> Optional[UserSettings]:
        """
        Update settings by user ID.
        """
        db_settings = self.db.query(UserSettingsModel).filter(UserSettingsModel.user_id == user_id).first()
        if not db_settings:
            db_settings = UserSettingsModel(
                id=str(uuid4()),
                user_id=user_id,
            )
            self.db.add(db_settings)
        update_data = settings_update.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            if hasattr(db_settings, field):
                setattr(db_settings, field, value)
        self.db.commit()
        self.db.refresh(db_settings)
        return UserSettings.model_validate(db_settings)

    async def delete(self, id: str) -> bool:
        """
        Delete user settings.
        """
        db_settings = self.db.query(UserSettingsModel).filter(UserSettingsModel.id == id).first()
        if not db_settings:
            return False
        self.db.delete(db_settings)
        self.db.commit()
        return True

    async def count(self, filters: Optional[Dict[str, Any]] = None) -> int:
        """
        Count user settings.
        """
        query = self.db.query(UserSettingsModel)
        if filters:
            for key, value in filters.items():
                if hasattr(UserSettingsModel, key):
                    query = query.filter(getattr(UserSettingsModel, key) == value)
        return query.count()
