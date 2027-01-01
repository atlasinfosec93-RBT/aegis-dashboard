import hashlib
import hmac
from typing import Any

from fastapi import Depends, Header, Query

from app.core.config import settings
from app.core.exceptions import AuthenticationError, AuthorizationError


def verify_api_key(api_key: str | None = Header(None, alias="X-API-Key")) -> bool:
    if not settings.API_KEY:
        return True
    if not api_key:
        raise AuthenticationError("API key required")
    if not hmac.compare_digest(api_key, settings.API_KEY):
        raise AuthenticationError("Invalid API key")
    return True


def verify_ws_token(token: str | None = Query(None)) -> bool:
    if not settings.WS_AUTH_REQUIRED:
        return True
    if not settings.API_KEY:
        return True
    if not token:
        raise AuthenticationError("WebSocket token required")
    if not hmac.compare_digest(token, settings.API_KEY):
        raise AuthenticationError("Invalid WebSocket token")
    return True


async def get_current_user(api_key_valid: bool = Depends(verify_api_key)) -> dict[str, Any]:
    return {"authenticated": True, "api_key_valid": api_key_valid}


async def require_admin(user: dict[str, Any] | None = None) -> dict[str, Any]:
    if user is None:
        from app.core.security import get_current_user
        user = await get_current_user()
    if not user.get("is_admin", False):
        raise AuthorizationError("Admin access required")
    return user


def generate_api_key() -> str:
    import secrets
    return f"aegis_{secrets.token_urlsafe(32)}"


def hash_api_key(api_key: str) -> str:
    return hashlib.sha256(api_key.encode()).hexdigest()
