"""
Custom exception classes for the application.

Provides domain-specific exceptions for better error handling.
"""
from typing import Any


class PathSenseException(Exception):
    """Base exception for PathSense application."""

    def __init__(self, message: str, details: Any = None) -> None:
        self.message = message
        self.details = details
        super().__init__(message)


class NotFoundException(PathSenseException):
    """Exception raised when a resource is not found."""

    pass


class BadRequestException(PathSenseException):
    """Exception raised for invalid requests."""

    pass


class UnauthorizedException(PathSenseException):
    """Exception raised for unauthorized access."""

    pass


class ForbiddenException(PathSenseException):
    """Exception raised when access is forbidden."""

    pass


class ConflictException(PathSenseException):
    """Exception raised when a resource conflict occurs."""

    pass


class InternalServerException(PathSenseException):
    """Exception raised for internal server errors."""

    pass


class ServiceUnavailableException(PathSenseException):
    """Exception raised when a service is unavailable."""

    pass
