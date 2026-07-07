"""
User repository implementation using SQLAlchemy.
"""
from typing import Optional, List, Dict, Any
from uuid import uuid4
from sqlalchemy.orm import Session
from app.repositories.base import BaseRepository
from app.schemas.user import User, UserCreate, UserUpdate
from app.models.user import User as UserModel


class UserRepository(BaseRepository[User]):
    """
    Repository for user-related database operations.
    """

    def __init__(self, db: Session) -> None:
        """
        Initialize the repository with a database session.
        """
        super().__init__()
        self.db = db

    async def get_by_id(self, id: str) -> Optional[User]:
        """
        Get a user by ID.

        Args:
            id: User ID

        Returns:
            User if found, None otherwise
        """
        db_user = self.db.query(UserModel).filter(UserModel.id == id).first()
        if db_user:
            return User.model_validate(db_user)
        return None

    async def get_by_email(self, email: str) -> Optional[User]:
        """
        Get a user by email.

        Args:
            email: User email

        Returns:
            User if found, None otherwise
        """
        db_user = self.db.query(UserModel).filter(UserModel.email == email).first()
        if db_user:
            return User.model_validate(db_user)
        return None

    async def get_all(
        self,
        skip: int = 0,
        limit: int = 100,
        filters: Optional[Dict[str, Any]] = None,
    ) -> List[User]:
        """
        Get all users.
        """
        query = self.db.query(UserModel)
        if filters:
            for key, value in filters.items():
                if hasattr(UserModel, key):
                    query = query.filter(getattr(UserModel, key) == value)
        db_users = query.offset(skip).limit(limit).all()
        return [User.model_validate(user) for user in db_users]

    async def create(self, user_create: UserCreate) -> User:
        """
        Create a new user.

        Args:
            user_create: User creation data

        Returns:
            Created user
        """
        db_user = UserModel(
            id=str(uuid4()),
            email=user_create.email,
            full_name=user_create.full_name,
            is_active=True,
        )
        self.db.add(db_user)
        self.db.commit()
        self.db.refresh(db_user)
        return User.model_validate(db_user)

    async def update(self, id: str, user_update: UserUpdate) -> Optional[User]:
        """
        Update an existing user.

        Args:
            id: User ID
            user_update: User update data

        Returns:
            Updated user if found, None otherwise
        """
        db_user = self.db.query(UserModel).filter(UserModel.id == id).first()
        if not db_user:
            return None
        update_data = user_update.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            if hasattr(db_user, field) and field != "password":
                setattr(db_user, field, value)
        self.db.commit()
        self.db.refresh(db_user)
        return User.model_validate(db_user)

    async def delete(self, id: str) -> bool:
        """
        Delete a user.
        """
        db_user = self.db.query(UserModel).filter(UserModel.id == id).first()
        if not db_user:
            return False
        self.db.delete(db_user)
        self.db.commit()
        return True

    async def count(self, filters: Optional[Dict[str, Any]] = None) -> int:
        """
        Count users.
        """
        query = self.db.query(UserModel)
        if filters:
            for key, value in filters.items():
                if hasattr(UserModel, key):
                    query = query.filter(getattr(UserModel, key) == value)
        return query.count()

