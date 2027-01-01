from typing import Any

from fastapi import HTTPException, Request
from fastapi.responses import JSONResponse


class AegisException(Exception):
    def __init__(self, message: str, code: str = "INTERNAL_ERROR", status_code: int = 500, details: dict[str, Any] | None = None):
        self.message = message
        self.code = code
        self.status_code = status_code
        self.details = details or {}
        super().__init__(message)


class SystemMonitorError(AegisException):
    def __init__(self, message: str, details: dict[str, Any] | None = None):
        super().__init__(message, "SYSTEM_MONITOR_ERROR", 500, details)


class SecurityMonitorError(AegisException):
    def __init__(self, message: str, details: dict[str, Any] | None = None):
        super().__init__(message, "SECURITY_MONITOR_ERROR", 500, details)


class AuthenticationError(AegisException):
    def __init__(self, message: str = "Authentication required"):
        super().__init__(message, "AUTHENTICATION_ERROR", 401)


class AuthorizationError(AegisException):
    def __init__(self, message: str = "Insufficient permissions"):
        super().__init__(message, "AUTHORIZATION_ERROR", 403)


class NotFoundError(AegisException):
    def __init__(self, resource: str):
        super().__init__(f"{resource} not found", "NOT_FOUND", 404)


class ValidationError(AegisException):
    def __init__(self, message: str, details: dict[str, Any] | None = None):
        super().__init__(message, "VALIDATION_ERROR", 422, details)


async def aegis_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    if not isinstance(exc, AegisException):
        return await general_exception_handler(request, exc)
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "success": False,
            "error": {
                "code": exc.code,
                "message": exc.message,
                "details": exc.details,
            },
            "timestamp": __import__("datetime").datetime.utcnow().isoformat() + "Z",
        },
    )


async def http_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    if not isinstance(exc, HTTPException):
        return await general_exception_handler(request, exc)
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "success": False,
            "error": {
                "code": "HTTP_ERROR",
                "message": exc.detail,
                "details": {},
            },
            "timestamp": __import__("datetime").datetime.utcnow().isoformat() + "Z",
        },
    )


async def general_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "error": {
                "code": "INTERNAL_ERROR",
                "message": "An unexpected error occurred",
                "details": {"type": type(exc).__name__},
            },
            "timestamp": __import__("datetime").datetime.utcnow().isoformat() + "Z",
        },
    )
