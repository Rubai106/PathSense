"""
Report repository implementation using SQLAlchemy.
"""
from typing import Optional, List, Dict, Any
from uuid import uuid4
from sqlalchemy.orm import Session
from app.repositories.base import BaseRepository
from app.schemas.community import CommunityReport, ReportCreate, ReportUpdate
from app.models.community_reports import CommunityReport as CommunityReportModel


class ReportRepository(BaseRepository[CommunityReport]):
    """
    Repository for community report database operations.
    """

    def __init__(self, db: Session) -> None:
        """
        Initialize the repository with a database session.
        """
        super().__init__()
        self.db = db

    async def get_by_id(self, id: str) -> Optional[CommunityReport]:
        """
        Get a report by ID.
        """
        db_report = self.db.query(CommunityReportModel).filter(CommunityReportModel.id == id).first()
        if db_report:
            return CommunityReport.model_validate(db_report)
        return None

    async def get_by_user_id(self, user_id: str, skip: int = 0, limit: int = 100) -> List[CommunityReport]:
        """
        Get reports by user ID.
        """
        db_reports = self.db.query(CommunityReportModel)\
            .filter(CommunityReportModel.user_id == user_id)\
            .order_by(CommunityReportModel.created_at.desc())\
            .offset(skip)\
            .limit(limit)\
            .all()
        return [CommunityReport.model_validate(report) for report in db_reports]

    async def get_all(
        self,
        skip: int = 0,
        limit: int = 100,
        filters: Optional[Dict[str, Any]] = None,
    ) -> List[CommunityReport]:
        """
        Get community reports.
        """
        query = self.db.query(CommunityReportModel)
        if filters:
            for key, value in filters.items():
                if hasattr(CommunityReportModel, key):
                    query = query.filter(getattr(CommunityReportModel, key) == value)
        db_reports = query.order_by(CommunityReportModel.created_at.desc()).offset(skip).limit(limit).all()
        return [CommunityReport.model_validate(report) for report in db_reports]

    async def get_by_location(self, location: dict, radius: float = 1000) -> List[CommunityReport]:
        """
        Get reports within a radius of a location (simplified).
        """
        # For simplicity, return all reports - in real implementation, use spatial queries
        db_reports = self.db.query(CommunityReportModel).order_by(CommunityReportModel.created_at.desc()).all()
        return [CommunityReport.model_validate(report) for report in db_reports]

    async def get_pending(self, skip: int = 0, limit: int = 100) -> List[CommunityReport]:
        """
        Get pending reports.
        """
        db_reports = self.db.query(CommunityReportModel)\
            .filter(CommunityReportModel.status == "pending")\
            .order_by(CommunityReportModel.created_at.desc())\
            .offset(skip)\
            .limit(limit)\
            .all()
        return [CommunityReport.model_validate(report) for report in db_reports]

    async def upvote(self, id: str) -> Optional[CommunityReport]:
        """
        Upvote a report.
        """
        db_report = self.db.query(CommunityReportModel).filter(CommunityReportModel.id == id).first()
        if not db_report:
            return None
        db_report.upvotes += 1
        self.db.commit()
        self.db.refresh(db_report)
        return CommunityReport.model_validate(db_report)

    async def create(self, report_create: ReportCreate, user_id: str) -> CommunityReport:
        """
        Create a community report.
        """
        db_report = CommunityReportModel(
            id=str(uuid4()),
            user_id=user_id,
            location=report_create.location,
            hazard_type=report_create.hazard_type,
            description=report_create.description,
            severity=report_create.severity,
            images=report_create.images,
        )
        self.db.add(db_report)
        self.db.commit()
        self.db.refresh(db_report)
        return CommunityReport.model_validate(db_report)

    async def update(self, id: str, report_update: ReportUpdate) -> Optional[CommunityReport]:
        """
        Update a community report.
        """
        db_report = self.db.query(CommunityReportModel).filter(CommunityReportModel.id == id).first()
        if not db_report:
            return None
        update_data = report_update.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            if hasattr(db_report, field):
                setattr(db_report, field, value)
        self.db.commit()
        self.db.refresh(db_report)
        return CommunityReport.model_validate(db_report)

    async def delete(self, id: str) -> bool:
        """
        Delete a report.
        """
        db_report = self.db.query(CommunityReportModel).filter(CommunityReportModel.id == id).first()
        if not db_report:
            return False
        self.db.delete(db_report)
        self.db.commit()
        return True

    async def count(self, filters: Optional[Dict[str, Any]] = None) -> int:
        """
        Count reports.
        """
        query = self.db.query(CommunityReportModel)
        if filters:
            for key, value in filters.items():
                if hasattr(CommunityReportModel, key):
                    query = query.filter(getattr(CommunityReportModel, key) == value)
        return query.count()
