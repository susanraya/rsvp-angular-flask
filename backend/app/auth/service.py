"""Business logic for organiser sign-up and login.

Kept free of Flask and HTTP concerns so it can be unit tested directly: it takes a
database session and plain values, and raises a specific exception for the
business rule the route needs to translate into an error response.
"""

import secrets

from sqlalchemy.orm import Session
from werkzeug.security import check_password_hash, generate_password_hash

from app.models import Organiser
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
