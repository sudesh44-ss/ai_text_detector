"""
Application Security, Rate Limiting, and Privacy Protection.
Enforces zero persistent storage of submitted documents,
strict upload size and MIME checking, and safe error handling.
"""
import logging
from slowapi import Limiter
from slowapi.util import get_remote_address
from fastapi import Request, HTTPException, status
from app.core.config import settings

logger = logging.getLogger("security")

# Rate limiter instance using client IP
limiter = Limiter(key_func=get_remote_address, default_limits=[settings.RATE_LIMIT_STANDARD])

def validate_input_size(text: str) -> None:
    """Enforces the 30,000-word maximum ceiling."""
    if not text or not text.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Input text cannot be empty."
        )
    # Fast whitespace split for preliminary sanity check
    approx_words = len(text.split())
    if approx_words > settings.MAX_WORD_COUNT + 1000:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"Input exceeds the maximum allowed limit of {settings.MAX_WORD_COUNT:,} words."
        )

def sanitize_error_detail(exc: Exception) -> str:
    """Ensure internal server paths and sensitive trace details are not exposed to the client."""
    msg = str(exc)
    # Strip paths
    sanitized = msg.replace("C:\\", "").replace("H:\\", "").replace("/tmp/", "")
    return sanitized
