"""Business logic for session validity, inactivity expiry and sign-out.

Kept free of Flask and HTTP concerns so it can be unit tested directly: it takes a
database session and plain values, and raises a specific exception for the business
rule the route needs to translate into a 401 response.

Every organiser-only endpoint validates the caller's bearer token through
`get_valid_session` (or the convenience `authenticate_request`) before it reads or
changes anything, so a revoked or expired session can never reach organiser pages.
"""

import os
from datetime import UTC, datetime, timedelta

from sqlalchemy.orm import Session as DBSession

from app.models import Session as SessionModel


class InvalidSessionError(Exception):
    """Raised when a bearer token is missing, unknown, revoked, or expired.

    Deliberately carries no detail about which of those applies: every caller
    translates this into the same generic 401 UNAUTHORIZED response.
    """


def _utcnow() -> datetime:
    return datetime.now(UTC)


def _clean_env_value(raw: str) -> str:
    """Strip whitespace and, if present, the `<...>` placeholder wrapping left over
    from an unedited `.env.example` value, so a stray template marker never breaks
    parsing of an otherwise valid setting."""
    value = raw.strip()
    if value.startswith("<") and value.endswith(">"):
        value = value[1:-1].strip()
    return value


def _inactivity_minutes() -> float:
    """The configured inactivity expiry, read at call time so it can be overridden
    per environment (and per test) without restarting the process."""
    return float(_clean_env_value(os.getenv("SESSION_INACTIVITY_MINUTES", "30")))


def _as_aware(value: datetime) -> datetime:
    return value if value.tzinfo is not None else value.replace(tzinfo=UTC)


def _is_expired(session: SessionModel) -> bool:
    expiry = _as_aware(session.last_active_at) + timedelta(minutes=_inactivity_minutes())
    return _utcnow() >= expiry


def extract_bearer_token(authorization_header: str | None) -> str:
    """Pull the opaque token out of an `Authorization: Bearer <token>` header.

    Returns an empty string for a missing header or any other scheme, which
    `get_valid_session` then rejects the same way as an unknown token.
    """
    if not authorization_header:
        return ""

    scheme, _, token = authorization_header.partition(" ")
    if scheme.lower() != "bearer":
        return ""

    return token.strip()


def get_valid_session(db: DBSession, token: str) -> SessionModel:
    """Look up a session by its token, enforcing it is neither revoked nor expired.

    Touches `last_active_at` on success, so the inactivity window restarts from this
    call. Raises `InvalidSessionError` for a missing, unknown, revoked, or expired
    token.
    """
    if not token:
        raise InvalidSessionError()

    session = db.query(SessionModel).filter(SessionModel.token == token).first()
    if session is None or session.revoked_at is not None:
        raise InvalidSessionError()

    if _is_expired(session):
        raise InvalidSessionError()

    session.last_active_at = _utcnow()
    db.add(session)
    db.commit()
    db.refresh(session)
    return session


def authenticate_request(db: DBSession, authorization_header: str | None) -> SessionModel:
    """Validate the bearer token carried by a request's `Authorization` header.

    The single entry point organiser-only views use to resolve "who is calling, and
    is their session still valid" without ever trusting an identity from the body.
    """
    token = extract_bearer_token(authorization_header)
    return get_valid_session(db, token)


def revoke_session(db: DBSession, token: str) -> None:
    """Revoke a session token, so any later reuse of it is rejected.

    Raises `InvalidSessionError` when the token is missing, unknown, already
    revoked, or expired -- sign-out must never report a false success.
    """
    session = get_valid_session(db, token)
    session.revoked_at = _utcnow()
    db.add(session)
    db.commit()
