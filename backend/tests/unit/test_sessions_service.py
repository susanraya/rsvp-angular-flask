"""Unit tests for app.sessions.service."""

import secrets
from datetime import UTC, datetime, timedelta

import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.database import Base
from app.models import Organiser  # noqa: F401 -- registers the table on Base
from app.models import Session as SessionModel
from app.sessions.service import (
    InvalidSessionError,
    authenticate_request,
    extract_bearer_token,
    get_valid_session,
    revoke_session,
)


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


def _make_session(db_session, *, last_active_at=None, revoked_at=None) -> SessionModel:
    organiser = Organiser(email="alice@example.com", password_hash=secrets.token_urlsafe(16))
    db_session.add(organiser)
    db_session.commit()
    db_session.refresh(organiser)

    session = SessionModel(
        token=secrets.token_urlsafe(32),
        organiser_id=organiser.id,
        last_active_at=last_active_at or datetime.now(UTC),
        revoked_at=revoked_at,
    )
    db_session.add(session)
    db_session.commit()
    db_session.refresh(session)
    return session


def test_extract_bearer_token_reads_the_token_from_the_header():
    assert extract_bearer_token("Bearer abc123") == "abc123"


def test_extract_bearer_token_rejects_a_missing_or_malformed_header():
    assert extract_bearer_token(None) == ""
    assert extract_bearer_token("") == ""
    assert extract_bearer_token("abc123") == ""
    assert extract_bearer_token("Basic abc123") == ""


def test_ac009_logout_revokes_the_session_token(db_session):
    session = _make_session(db_session)

    revoke_session(db_session, session.token)

    row = db_session.query(SessionModel).filter(SessionModel.token == session.token).first()
    assert row.revoked_at is not None


def test_ac009_a_revoked_token_no_longer_reaches_organiser_pages(db_session):
    session = _make_session(db_session)
    revoke_session(db_session, session.token)

    with pytest.raises(InvalidSessionError):
        get_valid_session(db_session, session.token)


def test_ac009_logging_out_an_already_revoked_session_fails(db_session):
    session = _make_session(db_session)
    revoke_session(db_session, session.token)

    with pytest.raises(InvalidSessionError):
        revoke_session(db_session, session.token)


def test_ac009_logout_rejects_an_unknown_token(db_session):
    with pytest.raises(InvalidSessionError):
        revoke_session(db_session, secrets.token_urlsafe(32))


def test_ac010_a_session_within_the_inactivity_window_is_valid(db_session, monkeypatch):
    monkeypatch.setenv("SESSION_INACTIVITY_MINUTES", "2")
    recent = datetime.now(UTC) - timedelta(minutes=1, seconds=50)
    session = _make_session(db_session, last_active_at=recent)

    valid = get_valid_session(db_session, session.token)

    assert valid.token == session.token


def test_ac010_a_session_past_the_inactivity_window_is_rejected(db_session, monkeypatch):
    monkeypatch.setenv("SESSION_INACTIVITY_MINUTES", "2")
    stale = datetime.now(UTC) - timedelta(minutes=2, seconds=10)
    session = _make_session(db_session, last_active_at=stale)

    with pytest.raises(InvalidSessionError):
        get_valid_session(db_session, session.token)


def test_ac010_a_successful_check_resets_the_inactivity_window(db_session, monkeypatch):
    monkeypatch.setenv("SESSION_INACTIVITY_MINUTES", "2")
    recent = datetime.now(UTC) - timedelta(minutes=1, seconds=50)
    session = _make_session(db_session, last_active_at=recent)

    valid = get_valid_session(db_session, session.token)

    last_active_at = valid.last_active_at
    if last_active_at.tzinfo is None:
        last_active_at = last_active_at.replace(tzinfo=UTC)
    assert last_active_at > recent


def test_ac010_rejects_a_missing_token(db_session):
    with pytest.raises(InvalidSessionError):
        get_valid_session(db_session, "")


def test_ac010_rejects_an_unknown_token(db_session):
    with pytest.raises(InvalidSessionError):
        get_valid_session(db_session, secrets.token_urlsafe(32))


def test_authenticate_request_resolves_a_valid_bearer_header(db_session):
    session = _make_session(db_session)

    resolved = authenticate_request(db_session, f"Bearer {session.token}")

    assert resolved.token == session.token


def test_authenticate_request_rejects_a_missing_header(db_session):
    with pytest.raises(InvalidSessionError):
        authenticate_request(db_session, None)
