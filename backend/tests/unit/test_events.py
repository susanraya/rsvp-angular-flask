"""Unit tests for app.events.service.create_event and build_public_rsvp_link."""

from datetime import UTC, datetime

import pytest
from pydantic import ValidationError
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.database import Base
from app.events.service import build_public_rsvp_link, create_event
from app.models import (
    Event,  # noqa: F401 -- registers the table on Base
    Organiser,  # noqa: F401 -- registers the table on Base
)
from app.models import Session as SessionModel  # noqa: F401 -- registers the table on Base
from app.schemas import EventCreateRequest


@pytest.fixture()
def db_session():
    engine = create_engine("sqlite:///:memory:", future=True)
    Base.metadata.create_all(bind=engine)
    session_factory = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)
    session = session_factory()
    try:
        yield session
    finally:
        session.close()


def test_ac011_creates_event_owned_by_the_caller(db_session):
    event = create_event(
        db_session,
        organiser_id="organiser-1",
        name="Maria's Birthday Bash",
        date=datetime(2027, 1, 15, 20, 0, tzinfo=UTC),
        place="The Blue Hall, 12 Oak Street",
        max_guests=50,
    )

    assert event.id
    assert event.organiser_id == "organiser-1"
    assert event.name == "Maria's Birthday Bash"
    assert event.place == "The Blue Hall, 12 Oak Street"
    assert event.max_guests == 50
    assert event.public_token

    rows = db_session.query(Event).filter(Event.id == event.id).all()
    assert len(rows) == 1


def test_ac011_generates_a_public_rsvp_link_from_the_token(db_session):
    event = create_event(
        db_session,
        organiser_id="organiser-1",
        name="Maria's Birthday Bash",
        date=datetime(2027, 1, 15, 20, 0, tzinfo=UTC),
        place="The Blue Hall, 12 Oak Street",
        max_guests=50,
    )

    link = build_public_rsvp_link(event.public_token)

    assert event.public_token in link
    assert link.startswith("http")


def test_ac011_two_events_get_distinct_public_tokens(db_session):
    first = create_event(
        db_session,
        organiser_id="organiser-1",
        name="Event One",
        date=datetime(2027, 1, 15, 20, 0, tzinfo=UTC),
        place="Place One",
        max_guests=10,
    )
    second = create_event(
        db_session,
        organiser_id="organiser-1",
        name="Event Two",
        date=datetime(2027, 2, 15, 20, 0, tzinfo=UTC),
        place="Place Two",
        max_guests=20,
    )

    assert first.public_token != second.public_token


def test_ac012_rejects_a_blank_name():
    with pytest.raises(ValidationError):
        EventCreateRequest(
            name="",
            date=datetime(2027, 1, 15, 20, 0, tzinfo=UTC),
            place="The Blue Hall, 12 Oak Street",
            max_guests=50,
        )


def test_ac012_rejects_a_blank_place():
    with pytest.raises(ValidationError):
        EventCreateRequest(
            name="Maria's Birthday Bash",
            date=datetime(2027, 1, 15, 20, 0, tzinfo=UTC),
            place="",
            max_guests=50,
        )


def test_ac012_rejects_a_zero_max_guests():
    with pytest.raises(ValidationError):
        EventCreateRequest(
            name="Maria's Garden Party",
            date=datetime(2027, 3, 2, 15, 0, tzinfo=UTC),
            place="Maria's Garden, 5 Elm Street",
            max_guests=0,
        )


def test_ac012_rejects_a_negative_max_guests():
    with pytest.raises(ValidationError):
        EventCreateRequest(
            name="Maria's Garden Party",
            date=datetime(2027, 3, 2, 15, 0, tzinfo=UTC),
            place="Maria's Garden, 5 Elm Street",
            max_guests=-5,
        )


def test_ac012_rejects_a_non_numeric_max_guests():
    with pytest.raises(ValidationError):
        EventCreateRequest(
            name="Maria's Office Mixer",
            date=datetime(2027, 4, 10, 18, 0, tzinfo=UTC),
            place="Downtown Lounge, 9 King Street",
            max_guests="many",
        )
