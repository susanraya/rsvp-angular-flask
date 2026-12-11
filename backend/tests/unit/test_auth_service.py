"""Unit tests for app.auth.service.signup_organiser and login_organiser."""

import secrets

import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.auth.service import (
    EmailAlreadyRegisteredError,
    InvalidCredentialsError,
    login_organiser,
    signup_organiser,
)
from app.database import Base
from app.models import Organiser  # noqa: F401 -- registers the table on Base
from app.models import Session as SessionModel  # noqa: F401 -- registers the table on Base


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


def test_ac004_logs_in_with_correct_credentials_and_issues_a_session(db_session):
    pw = secrets.token_urlsafe(16)
    signup_organiser(db_session, "dana@example.com", pw)

    session = login_organiser(db_session, "dana@example.com", pw)

    assert session.token
    assert pw not in session.token
    rows = db_session.query(SessionModel).filter(SessionModel.token == session.token).all()
    assert len(rows) == 1


def test_ac004_logs_in_regardless_of_email_case_and_whitespace(db_session):
    pw = secrets.token_urlsafe(16)
    signup_organiser(db_session, "dana2@example.com", pw)

    session = login_organiser(db_session, "  Dana2@Example.com  ", pw)

    assert session.token


def test_ac005_rejects_wrong_password_generically(db_session):
    pw = secrets.token_urlsafe(16)
    wrong_pw = secrets.token_urlsafe(16)
    signup_organiser(db_session, "erin@example.com", pw)

    with pytest.raises(InvalidCredentialsError):
        login_organiser(db_session, "erin@example.com", wrong_pw)


def test_ac005_rejects_unknown_email_with_the_same_error(db_session):
    with pytest.raises(InvalidCredentialsError):
        login_organiser(db_session, "doesntexist@example.com", "AnyPass!23")


def test_ac005_rejects_missing_password(db_session):
    pw = secrets.token_urlsafe(16)
    signup_organiser(db_session, "frank@example.com", pw)

    with pytest.raises(InvalidCredentialsError):
        login_organiser(db_session, "frank@example.com", "")


def test_ac005_rejects_missing_email(db_session):
    pw = secrets.token_urlsafe(16)
    signup_organiser(db_session, "grace@example.com", pw)

    with pytest.raises(InvalidCredentialsError):
        login_organiser(db_session, "", pw)


def test_ac005_no_session_created_on_failed_login(db_session):
    pw = secrets.token_urlsafe(16)
    signup_organiser(db_session, "hank@example.com", pw)

    with pytest.raises(InvalidCredentialsError):
        login_organiser(db_session, "hank@example.com", secrets.token_urlsafe(16))

    assert db_session.query(SessionModel).count() == 0
