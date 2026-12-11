"""Unit tests for app.auth.service.signup_organiser."""

import secrets

import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.auth.service import EmailAlreadyRegisteredError, signup_organiser
from app.database import Base
from app.models import Organiser  # noqa: F401 -- registers the table on Base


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


def test_ac001_creates_account_with_hashed_password(db_session):
    pw = secrets.token_urlsafe(16)

    organiser = signup_organiser(db_session, "alice@example.com", pw)

    assert organiser.id
    assert organiser.email == "alice@example.com"
    # The hash is stored, never the plain-text value.
    assert organiser.password_hash != pw
    assert pw not in organiser.password_hash


def test_ac001_normalizes_email_case_and_whitespace(db_session):
    pw = secrets.token_urlsafe(16)

    organiser = signup_organiser(db_session, "  Alice@Example.com  ", pw)

    assert organiser.email == "alice@example.com"


def test_ac002_rejects_a_duplicate_email(db_session):
    pw1 = secrets.token_urlsafe(16)
    pw2 = secrets.token_urlsafe(16)

    signup_organiser(db_session, "alice@example.com", pw1)

    with pytest.raises(EmailAlreadyRegisteredError):
        signup_organiser(db_session, "alice@example.com", pw2)

    # No duplicate row was created, and the original account is untouched.
    rows = db_session.query(Organiser).filter(Organiser.email == "alice@example.com").all()
    assert len(rows) == 1
    assert rows[0].password_hash is not None


def test_ac002_rejects_duplicate_email_regardless_of_case(db_session):
    pw1 = secrets.token_urlsafe(16)
    pw2 = secrets.token_urlsafe(16)

    signup_organiser(db_session, "bob@example.com", pw1)

    with pytest.raises(EmailAlreadyRegisteredError):
        signup_organiser(db_session, "Bob@Example.com", pw2)
