"""Business logic for creating an event.

Kept free of Flask and HTTP concerns so it can be unit tested directly: it takes a
database session and plain values and returns the created model.
"""

import os
import secrets
from datetime import datetime

from sqlalchemy.orm import Session

from app.models import Event


def _clean_env_value(raw: str) -> str:
    """Strip whitespace and, if present, the `<...>` placeholder wrapping left over
    from an unedited `.env.example` value, so a stray template marker never leaks
    into a URL built from an otherwise valid setting."""
    value = raw.strip()
    if value.startswith("<") and value.endswith(">"):
        value = value[1:-1].strip()
    return value


def _public_base_url() -> str:
    """The base URL the public RSVP link is built on, read at call time so it can
    be overridden per environment (and per test) without restarting the process."""
    raw = os.getenv("PUBLIC_BASE_URL", "http://localhost:5173")
    return _clean_env_value(raw).rstrip("/")


def build_public_rsvp_link(public_token: str) -> str:
    """The public, no-login RSVP link for an event's public token."""
    return f"{_public_base_url()}/public/events/{public_token}"


def create_event(
    db: Session,
    organiser_id: str,
    name: str,
    date: datetime,
    place: str,
    max_guests: int,
) -> Event:
    """Create an event owned by `organiser_id`, with a freshly generated public
    RSVP token.

    Input validation (blank fields, non-positive or non-numeric max guest count)
    is already enforced by the request model before this is called; this function
    only persists the event and mints its public token.
    """
    event = Event(
        organiser_id=organiser_id,
        name=name,
        date=date,
        place=place,
        max_guests=max_guests,
        public_token=secrets.token_urlsafe(16),
    )
    db.add(event)
    db.commit()
    db.refresh(event)
    return event
