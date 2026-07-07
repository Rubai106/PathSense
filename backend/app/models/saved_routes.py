"""
Saved routes SQLAlchemy model.
"""
from sqlalchemy import Column, String, DateTime, JSON, ForeignKey, Integer, Float, Boolean
from sqlalchemy.sql import func
from app.dependencies.database import Base


class SavedRoute(Base):
    """Saved route model."""

    __tablename__ = "saved_routes"

    id = Column(String, primary_key=True, index=True)
    user_id = Column(String, ForeignKey("users.id"), nullable=False, index=True)
    name = Column(String, nullable=False)
    origin = Column(JSON, nullable=False)
    destination = Column(JSON, nullable=False)
    waypoints = Column(JSON, nullable=False, default=list)
    geometry = Column(JSON, nullable=True)
    distance = Column(Float, nullable=False)
    duration = Column(Integer, nullable=False)
    accessibility_score = Column(Float, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
