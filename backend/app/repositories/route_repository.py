"""
Route repository implementation using SQLAlchemy.
"""
from typing import Optional, List, Dict, Any
from uuid import uuid4
from sqlalchemy.orm import Session
from app.repositories.base import BaseRepository
from app.schemas.route import Route, RouteCreate, RouteUpdate
from app.models.saved_routes import SavedRoute
from app.models.favorites import Favorite


class RouteRepository(BaseRepository[Route]):
    """
    Repository for route-related database operations.
    """

    def __init__(self, db: Session) -> None:
        """
        Initialize the repository with a database session.
        """
        super().__init__()
        self.db = db

    async def get_by_id(self, id: str) -> Optional[Route]:
        """
        Get a route by ID.
        """
        db_route = self.db.query(SavedRoute).filter(SavedRoute.id == id).first()
        if db_route:
            return Route.model_validate(db_route)
        return None

    async def get_by_user_id(self, user_id: str, skip: int = 0, limit: int = 100) -> List[Route]:
        """
        Get routes by user ID.

        Args:
            user_id: User ID
            skip: Number of records to skip
            limit: Maximum number of records to return

        Returns:
            List of routes
        """
        db_routes = self.db.query(SavedRoute)\
            .filter(SavedRoute.user_id == user_id)\
            .order_by(SavedRoute.created_at.desc())\
            .offset(skip)\
            .limit(limit)\
            .all()
        return [Route.model_validate(route) for route in db_routes]

    async def get_favorites(self, user_id: str) -> List[Route]:
        """
        Get favorite routes for a user.

        Args:
            user_id: User ID

        Returns:
            List of favorite routes
        """
        db_favorites = self.db.query(Favorite).filter(Favorite.user_id == user_id).all()
        route_ids = [fav.route_id for fav in db_favorites]
        if not route_ids:
            return []
        db_routes = self.db.query(SavedRoute).filter(SavedRoute.id.in_(route_ids)).all()
        return [Route.model_validate(route) for route in db_routes]

    async def get_all(
        self,
        skip: int = 0,
        limit: int = 100,
        filters: Optional[Dict[str, Any]] = None,
    ) -> List[Route]:
        """
        Get all routes.
        """
        query = self.db.query(SavedRoute)
        if filters:
            for key, value in filters.items():
                if hasattr(SavedRoute, key):
                    query = query.filter(getattr(SavedRoute, key) == value)
        db_routes = query.offset(skip).limit(limit).all()
        return [Route.model_validate(route) for route in db_routes]

    async def create(self, route_create: RouteCreate, user_id: str) -> Route:
        """
        Create a new route.

        Args:
            route_create: Route creation data
            user_id: User ID

        Returns:
            Created route
        """
        db_route = SavedRoute(
            id=str(uuid4()),
            user_id=user_id,
            name=route_create.name,
            origin=route_create.origin,
            destination=route_create.destination,
            waypoints=route_create.waypoints,
            distance=0.0,
            duration=0,
        )
        self.db.add(db_route)
        self.db.commit()
        self.db.refresh(db_route)
        return Route.model_validate(db_route)

    async def update(self, id: str, route_update: RouteUpdate) -> Optional[Route]:
        """
        Update an existing route.
        """
        db_route = self.db.query(SavedRoute).filter(SavedRoute.id == id).first()
        if not db_route:
            return None
        update_data = route_update.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            if hasattr(db_route, field):
                setattr(db_route, field, value)
        self.db.commit()
        self.db.refresh(db_route)
        return Route.model_validate(db_route)

    async def delete(self, id: str) -> bool:
        """
        Delete a route.
        """
        db_route = self.db.query(SavedRoute).filter(SavedRoute.id == id).first()
        if not db_route:
            return False
        self.db.delete(db_route)
        self.db.commit()
        return True

    async def count(self, filters: Optional[Dict[str, Any]] = None) -> int:
        """
        Count routes.
        """
        query = self.db.query(SavedRoute)
        if filters:
            for key, value in filters.items():
                if hasattr(SavedRoute, key):
                    query = query.filter(getattr(SavedRoute, key) == value)
        return query.count()

