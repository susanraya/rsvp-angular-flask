"""Business logic for organiser sign-up.

Kept free of Flask and HTTP concerns so it can be unit tested directly: it takes a
database session and plain values, and raises a specific exception for the one
business rule the route needs to translate into an error response.
"""

from sqlalchemy.orm import Session
from werkzeug.security import generate_password_hash

from app.models import Organiser


class EmailAlreadyRegisteredError(Exception):
    """Raised when an account already exists for the submitted email."""

    def __init__(self, email: str) -> None:
        super().__init__(f"An account already exists for {email}.")
        self.email = email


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
