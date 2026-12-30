from fastapi import Depends, HTTPException, Header, WebSocket, Query
from typing import Optional
import hashlib
import hmac
import time

from app.core.config import settings
from app.core.exceptions import AuthenticationError, AuthorizationError


def verify_api_key(api_key: Optional[str] = Header(None, alias="X-API-Key")) -> bool:
    if not settings.API_KEY:
        return True
    if not api_key:
        raise AuthenticationError("API key required")
    if not hmac.compare_digest(api_key, settings.API_KEY):
        raise AuthenticationError("Invalid API key")
    return True


def verify_ws_token(token: Optional[str] = Query(None)) -> bool:
    if not settings.WS_AUTH_REQUIRED:
        return True
    if not settings.API_KEY:
        return True
    if not token:
        raise AuthenticationError("WebSocket token required")
    if not hmac.compare_digest(token, settings.API_KEY):
        raise AuthenticationError("Invalid WebSocket token")
    return True


async def get_current_user(api_key_valid: bool = Depends(verify_api_key)) -> dict:
    return {"authenticated": True, "api_key_valid": api_key_valid}


def require_admin(user: dict = Depends(get_current_user)) -> dict:
    if not user.get("is_admin", False):
        raise AuthorizationError("Admin access required")
    return user


def generate_api_key() -> str:
    import secrets
    return f"aegis_{secrets.token_urlsafe(32)}"


def hash_api_key(api_key: str) -> str:
    return hashlib.sha256(api_key.encode()).hexdigest()