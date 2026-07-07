"""
Exception handlers for the FastAPI application.

Provides custom exception handlers for consistent error responses.
"""
from fastapi import Request, status
from fastapi.responses import JSONResponse
from app.core.exceptions import (
    PathSenseException,
    NotFoundException,
    BadRequestException,
    UnauthorizedException,
    ForbiddenException,
    ConflictException,
    InternalServerException,
    ServiceUnavailableException,
)


async def pathsense_exception_handler(request: Request, exc: PathSenseException) -> JSONResponse:
    """
    Handle PathSense base exceptions.

    Args:
        request: FastAPI request
        exc: PathSense exception

    Returns:
        JSON response with error details
    """
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "error": {
                "type": "PathSenseException",
                "message": exc.message,
                "details": exc.details,
            }
        },
    )


async def not_found_exception_handler(request: Request, exc: NotFoundException) -> JSONResponse:
    """
    Handle not found exceptions.

    Args:
        request: FastAPI request
        exc: NotFoundException

    Returns:
        JSON response with 404 status
    """
    return JSONResponse(
        status_code=status.HTTP_404_NOT_FOUND,
        content={
            "error": {
                "type": "NotFoundException",
                "message": exc.message,
                "details": exc.details,
            }
        },
    )


async def bad_request_exception_handler(request: Request, exc: BadRequestException) -> JSONResponse:
    """
    Handle bad request exceptions.

    Args:
        request: FastAPI request
        exc: BadRequestException

    Returns:
        JSON response with 400 status
    """
    return JSONResponse(
        status_code=status.HTTP_400_BAD_REQUEST,
        content={
            "error": {
                "type": "BadRequestException",
                "message": exc.message,
                "details": exc.details,
            }
        },
    )


async def unauthorized_exception_handler(request: Request, exc: UnauthorizedException) -> JSONResponse:
    """
    Handle unauthorized exceptions.

    Args:
        request: FastAPI request
        exc: UnauthorizedException

    Returns:
        JSON response with 401 status
    """
    return JSONResponse(
        status_code=status.HTTP_401_UNAUTHORIZED,
        content={
            "error": {
                "type": "UnauthorizedException",
                "message": exc.message,
                "details": exc.details,
            }
        },
    )


async def forbidden_exception_handler(request: Request, exc: ForbiddenException) -> JSONResponse:
    """
    Handle forbidden exceptions.

    Args:
        request: FastAPI request
        exc: ForbiddenException

    Returns:
        JSON response with 403 status
    """
    return JSONResponse(
        status_code=status.HTTP_403_FORBIDDEN,
        content={
            "error": {
                "type": "ForbiddenException",
                "message": exc.message,
                "details": exc.details,
            }
        },
    )


async def conflict_exception_handler(request: Request, exc: ConflictException) -> JSONResponse:
    """
    Handle conflict exceptions.

    Args:
        request: FastAPI request
        exc: ConflictException

    Returns:
        JSON response with 409 status
    """
    return JSONResponse(
        status_code=status.HTTP_409_CONFLICT,
        content={
            "error": {
                "type": "ConflictException",
                "message": exc.message,
                "details": exc.details,
            }
        },
    )


async def internal_server_exception_handler(request: Request, exc: InternalServerException) -> JSONResponse:
    """
    Handle internal server exceptions.

    Args:
        request: FastAPI request
        exc: InternalServerException

    Returns:
        JSON response with 500 status
    """
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "error": {
                "type": "InternalServerException",
                "message": exc.message,
                "details": exc.details,
            }
        },
    )


async def service_unavailable_exception_handler(request: Request, exc: ServiceUnavailableException) -> JSONResponse:
    """
    Handle service unavailable exceptions.

    Args:
        request: FastAPI request
        exc: ServiceUnavailableException

    Returns:
        JSON response with 503 status
    """
    return JSONResponse(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        content={
            "error": {
                "type": "ServiceUnavailableException",
                "message": exc.message,
                "details": exc.details,
            }
        },
    )
