"""
Favorites SQLAlchemy model.
"""
from sqlalchemy import Column, String, DateTime, ForeignKey
from sqlalchemy.sql import func
from app.dependencies.database import Base


class Favorite(Base):
    """Favorite model."""

    __tablename__ = "favorites"

    id = Column(String, primary_key=True, index=True)
    user_id = Column(String, ForeignKey("users.id"), nullable=False, index=True)
    route_id = Column(String, ForeignKey("saved_routes.id"), nullable=False, index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
