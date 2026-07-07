"""
History repository implementation using SQLAlchemy.
"""
from typing import Optional, List, Dict, Any
from uuid import uuid4
from sqlalchemy.orm import Session
from app.repositories.base import BaseRepository
from app.schemas.history import HistoryItem
from app.models.analysis_history import AnalysisHistory


class HistoryRepository(BaseRepository[HistoryItem]):
    """
    Repository for history database operations.
    """

    def __init__(self, db: Session) -> None:
        """
        Initialize the repository with a database session.
        """
        super().__init__()
        self.db = db

    async def get_by_id(self, id: str) -> Optional[HistoryItem]:
        """
        Get a history item by ID.
        """
        db_item = self.db.query(AnalysisHistory).filter(AnalysisHistory.id == id).first()
        if db_item:
            return HistoryItem.model_validate(db_item)
        return None

    async def get_by_user_id(self, user_id: str, skip: int = 0, limit: int = 100) -> List[HistoryItem]:
        """
        Get history items by user ID.

        Args:
            user_id: User ID
            skip: Number of records to skip
            limit: Maximum number of records to return

        Returns:
            List of history items
        """
        db_items = self.db.query(AnalysisHistory)\
            .filter(AnalysisHistory.user_id == user_id)\
            .order_by(AnalysisHistory.created_at.desc())\
            .offset(skip)\
            .limit(limit)\
            .all()
        return [HistoryItem.model_validate(item) for item in db_items]

    async def get_all(
        self,
        skip: int = 0,
        limit: int = 100,
        filters: Optional[Dict[str, Any]] = None,
    ) -> List[HistoryItem]:
        """
        Get all history items.
        """
        query = self.db.query(AnalysisHistory)
        if filters:
            for key, value in filters.items():
                if hasattr(AnalysisHistory, key):
                    query = query.filter(getattr(AnalysisHistory, key) == value)
        db_items = query.order_by(AnalysisHistory.created_at.desc()).offset(skip).limit(limit).all()
        return [HistoryItem.model_validate(item) for item in db_items]

    async def create(self, user_id: str, action_type: str, description: str, metadata: Dict[str, Any]) -> HistoryItem:
        """
        Create a new history item.

        Args:
            user_id: User ID
            action_type: Type of action
            description: Action description
            metadata: Additional metadata

        Returns:
            Created history item
        """
        db_item = AnalysisHistory(
            id=str(uuid4()),
            user_id=user_id,
            action_type=action_type,
            description=description,
            metadata=metadata,
        )
        self.db.add(db_item)
        self.db.commit()
        self.db.refresh(db_item)
        return HistoryItem.model_validate(db_item)

    async def update(self, id: str, entity: HistoryItem) -> Optional[HistoryItem]:
        """
        Update a history item (not used, history items are immutable).
        """
        return None

    async def delete(self, id: str) -> bool:
        """
        Delete a history item.
        """
        db_item = self.db.query(AnalysisHistory).filter(AnalysisHistory.id == id).first()
        if not db_item:
            return False
        self.db.delete(db_item)
        self.db.commit()
        return True

    async def count(self, filters: Optional[Dict[str, Any]] = None) -> int:
        """
        Count history items.
        """
        query = self.db.query(AnalysisHistory)
        if filters:
            for key, value in filters.items():
                if hasattr(AnalysisHistory, key):
                    query = query.filter(getattr(AnalysisHistory, key) == value)
        return query.count()

