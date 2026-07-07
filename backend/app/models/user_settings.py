"""
User settings SQLAlchemy model.
"""
from sqlalchemy import Column, String, DateTime, JSON, ForeignKey, Integer, Boolean
from sqlalchemy.sql import func
from app.dependencies.database import Base


class UserSettings(Base):
    """User settings model."""

    __tablename__ = "user_settings"

    id = Column(String, primary_key=True, index=True)
    user_id = Column(String, ForeignKey("users.id"), unique=True, nullable=False, index=True)
    mobility_type = Column(String, nullable=False, default="walking")
    preferred_radius = Column(Integer, nullable=False, default=500)
    avoid_hazards = Column(Boolean, nullable=False, default=True)
    notification_enabled = Column(Boolean, nullable=False, default=True)
    language = Column(String, nullable=False, default="en")
    theme = Column(String, nullable=False, default="light")
    custom_preferences = Column(JSON, nullable=False, default=dict)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
