"""
Community reports SQLAlchemy model.
"""
from sqlalchemy import Column, String, DateTime, JSON, ForeignKey, Integer, Boolean
from sqlalchemy.sql import func
from app.dependencies.database import Base


class CommunityReport(Base):
    """Community report model."""

    __tablename__ = "community_reports"

    id = Column(String, primary_key=True, index=True)
    user_id = Column(String, ForeignKey("users.id"), nullable=False, index=True)
    location = Column(JSON, nullable=False)
    hazard_type = Column(String, nullable=False)
    description = Column(String, nullable=False)
    severity = Column(String, nullable=False)
    images = Column(JSON, nullable=False, default=list)
    status = Column(String, nullable=False, default="pending")
    upvotes = Column(Integer, nullable=False, default=0)
    verified = Column(Boolean, nullable=False, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
