"""
Base repository interface.

Defines the common interface that all repositories should implement.
"""
from typing import Generic, TypeVar, Optional, List, Dict, Any

ModelType = TypeVar("ModelType")


class BaseRepository(Generic[ModelType]):
    """
    Base repository interface.

    All repositories should inherit from this class and implement its methods.
    """

    def __init__(self) -> None:
        """Initialize the repository."""
        pass

    async def get_by_id(self, id: str) -> Optional[ModelType]:
        """
        Get a single entity by ID.

        Args:
            id: Entity ID

        Returns:
            Entity if found, None otherwise
        """
        raise NotImplementedError

    async def get_all(
        self,
        skip: int = 0,
        limit: int = 100,
        filters: Optional[Dict[str, Any]] = None,
    ) -> List[ModelType]:
        """
        Get multiple entities with pagination and filtering.

        Args:
            skip: Number of records to skip
            limit: Maximum number of records to return
            filters: Optional filter criteria

        Returns:
            List of entities
        """
        raise NotImplementedError

    async def create(self, entity: ModelType) -> ModelType:
        """
        Create a new entity.

        Args:
            entity: Entity to create

        Returns:
            Created entity
        """
        raise NotImplementedError

    async def update(self, id: str, entity: ModelType) -> Optional[ModelType]:
        """
        Update an existing entity.

        Args:
            id: Entity ID
            entity: Updated entity data

        Returns:
            Updated entity if found, None otherwise
        """
        raise NotImplementedError

    async def delete(self, id: str) -> bool:
        """
        Delete an entity by ID.

        Args:
            id: Entity ID

        Returns:
            True if deleted, False otherwise
        """
        raise NotImplementedError

    async def count(self, filters: Optional[Dict[str, Any]] = None) -> int:
        """
        Count entities matching filters.

        Args:
            filters: Optional filter criteria

        Returns:
            Number of matching entities
        """
        raise NotImplementedError
