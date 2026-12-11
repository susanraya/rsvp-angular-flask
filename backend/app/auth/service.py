"""Business logic for organiser sign-up and login.

Kept free of Flask and HTTP concerns so it can be unit tested directly: it takes a
database session and plain values, and raises a specific exception for the
business rule the route needs to translate into an error response.
"""

import os
import secrets
from datetime import UTC, datetime, timedelta

from sqlalchemy.orm import Session
from werkzeug.security import check_password_hash, generate_password_hash

from app.email.service import DispatchFn, send_password_reset_email
from app.models import Organiser, PasswordResetToken
from app.models import Session as SessionModel


class EmailAlreadyRegisteredError(Exception):
    """Raised when an account already exists for the submitted email."""

    def __init__(self, email: str) -> None:
        super().__init__(f"An account already exists for {email}.")
        self.email = email


class InvalidCredentialsError(Exception):
    """Raised when the submitted email/password pair does not authenticate.

    Deliberately carries no detail about whether the email or the password was
    wrong, or whether the account exists at all: every caller must translate this
    into the single generic invalid-credentials response.
    """


class InvalidResetTokenError(Exception):
    """Raised when a password reset token is unknown or has already been used.

    Deliberately carries no detail distinguishing the two cases: every caller
    translates this into the same generic invalid-reset-link response.
    """


class ExpiredResetTokenError(Exception):
    """Raised when a password reset token was issued but is past its expiry."""


def _utcnow() -> datetime:
    return datetime.now(UTC)


def _as_aware(value: datetime) -> datetime:
    return value if value.tzinfo is not None else value.replace(tzinfo=UTC)


def _clean_env_value(raw: str) -> str:
    """Strip whitespace and, if present, the `<...>` placeholder wrapping left over
    from an unedited `.env.example` value, so a stray template marker never breaks
    parsing of an otherwise valid setting."""
    value = raw.strip()
    if value.startswith("<") and value.endswith(">"):
        value = value[1:-1].strip()
    return value


def _password_reset_token_minutes() -> float:
    """How long a password reset link stays valid, read at call time so it can be
    overridden per environment (and per test) without restarting the process."""
    return float(_clean_env_value(os.getenv("PASSWORD_RESET_TOKEN_MINUTES", "60")))


def _public_base_url() -> str:
    raw = os.getenv("PUBLIC_BASE_URL", "http://localhost:5173")
    return _clean_env_value(raw).rstrip("/")


def build_password_reset_link(token: str) -> str:
    """The password reset link an organiser follows from their email."""
    return f"{_public_base_url()}/reset-password?token={token}"


def signup_organiser(db: Session, email: str, password: str) -> Organiser:
    """Create an organiser account, hashing the password before it is stored.

    Raises `EmailAlreadyRegisteredError` when an account already exists for the
    (case-insensitively matched) email, so no duplicate is ever created.
    """
    normalized_email = email.strip().lower()

    existing = db.query(Organiser).filter(Organiser.email == normalized_email).first()
    if existing is not None:
        raise EmailAlreadyRegisteredError(normalized_email)

    organiser = Organiser(
        email=normalized_email,
        password_hash=generate_password_hash(password),
    )
    db.add(organiser)
    db.commit()
    db.refresh(organiser)
    return organiser


def login_organiser(db: Session, email: str, password: str) -> SessionModel:
    """Authenticate an organiser and issue a new opaque session token.

    Raises `InvalidCredentialsError` for any bad credential -- unknown email,
    wrong password, or an empty field -- so the route always returns the same
    generic response and never discloses which part was wrong.
    """
    normalized_email = email.strip().lower()

    organiser = None
    if normalized_email and password:
        organiser = db.query(Organiser).filter(Organiser.email == normalized_email).first()

    if organiser is None or not check_password_hash(organiser.password_hash, password):
        raise InvalidCredentialsError()

    session = SessionModel(
        token=secrets.token_urlsafe(32),
        organiser_id=organiser.id,
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    return session


def request_password_reset(
    db: Session,
    email: str,
    dispatch: DispatchFn | None = None,
) -> PasswordResetToken | None:
    """Issue a time-limited password reset token for a registered email and
    dispatch its reset link by email (AC-006).

    Returns `None`, and creates no token and sends no email, when the email is
    not registered (AC-007, NFR-004). Either way, the caller must return the
    same generic confirmation so account existence is never disclosed.
    """
    normalized_email = email.strip().lower()

    organiser = db.query(Organiser).filter(Organiser.email == normalized_email).first()
    if organiser is None:
        return None

    reset_token = PasswordResetToken(
        organiser_id=organiser.id,
        token=secrets.token_urlsafe(32),
        expires_at=_utcnow() + timedelta(minutes=_password_reset_token_minutes()),
    )
    db.add(reset_token)
    db.commit()
    db.refresh(reset_token)

    send_password_reset_email(
        db,
        recipient_email=organiser.email,
        reset_link=build_password_reset_link(reset_token.token),
        dispatch=dispatch,
    )
    return reset_token


def confirm_password_reset(db: Session, token: str, new_password: str) -> Organiser:
    """Set a new password from a valid, unexpired, unused reset token and mark the
    token used so it can never be reused (AC-008, NFR-004).

    Raises `InvalidResetTokenError` when the token is unknown or already used, and
    `ExpiredResetTokenError` when it was issued but is past its expiry. Neither
    case changes any organiser's password.
    """
    reset_token = db.query(PasswordResetToken).filter(PasswordResetToken.token == token).first()
    if reset_token is None or reset_token.used_at is not None:
        raise InvalidResetTokenError()

    if _utcnow() >= _as_aware(reset_token.expires_at):
        raise ExpiredResetTokenError()

    organiser = db.query(Organiser).filter(Organiser.id == reset_token.organiser_id).first()
    if organiser is None:
        raise InvalidResetTokenError()

    organiser.password_hash = generate_password_hash(new_password)
    reset_token.used_at = _utcnow()
    db.add(organiser)
    db.add(reset_token)
    db.commit()
    db.refresh(organiser)
    return organiser
