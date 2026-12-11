"""Unit tests for app.auth.service.signup_organiser and login_organiser."""

import secrets
from datetime import UTC, datetime, timedelta

import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from werkzeug.security import check_password_hash

from app.auth.service import (
    EmailAlreadyRegisteredError,
    ExpiredResetTokenError,
    InvalidCredentialsError,
    InvalidResetTokenError,
    confirm_password_reset,
    login_organiser,
    request_password_reset,
    signup_organiser,
)
from app.database import Base
from app.models import (
    Organiser,  # noqa: F401 -- registers the table on Base
    PasswordResetToken,
)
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


def _recorded_dispatches(store):
    def dispatch(api_key, to_email, subject, body):
        store.append((to_email, subject, body))

    return dispatch


def test_ac006_requests_a_reset_link_for_a_registered_email_and_sends_it(db_session, monkeypatch):
    monkeypatch.setenv("SENDGRID_API_KEY", "a-real-key")
    pw = secrets.token_urlsafe(16)
    signup_organiser(db_session, "alice@example.com", pw)
    sent = []

    reset_token = request_password_reset(
        db_session, "alice@example.com", dispatch=_recorded_dispatches(sent)
    )

    assert reset_token is not None
    assert reset_token.used_at is None
    rows = (
        db_session.query(PasswordResetToken)
        .filter(PasswordResetToken.organiser_id == reset_token.organiser_id)
        .all()
    )
    assert len(rows) == 1
    assert len(sent) == 1
    assert sent[0][0] == "alice@example.com"
    assert reset_token.token in sent[0][2]


def test_ac007_requesting_reset_for_unregistered_email_creates_no_token_and_sends_no_email(
    db_session,
):
    sent = []

    result = request_password_reset(
        db_session, "ghost@example.com", dispatch=_recorded_dispatches(sent)
    )

    assert result is None
    assert db_session.query(PasswordResetToken).count() == 0
    assert sent == []


def test_ac008_confirms_with_a_valid_token_and_updates_the_password_hash(db_session):
    old_pw = secrets.token_urlsafe(16)
    new_pw = secrets.token_urlsafe(16)
    organiser = signup_organiser(db_session, "erin@example.com", old_pw)
    reset_token = PasswordResetToken(
        organiser_id=organiser.id,
        token=secrets.token_urlsafe(32),
        expires_at=datetime.now(UTC) + timedelta(hours=1),
    )
    db_session.add(reset_token)
    db_session.commit()
    db_session.refresh(reset_token)

    updated = confirm_password_reset(db_session, reset_token.token, new_pw)

    assert check_password_hash(updated.password_hash, new_pw)
    assert not check_password_hash(updated.password_hash, old_pw)
    db_session.refresh(reset_token)
    assert reset_token.used_at is not None


def test_ac008_a_used_token_cannot_be_reused(db_session):
    old_pw = secrets.token_urlsafe(16)
    new_pw = secrets.token_urlsafe(16)
    another_pw = secrets.token_urlsafe(16)
    organiser = signup_organiser(db_session, "fiona@example.com", old_pw)
    reset_token = PasswordResetToken(
        organiser_id=organiser.id,
        token=secrets.token_urlsafe(32),
        expires_at=datetime.now(UTC) + timedelta(hours=1),
    )
    db_session.add(reset_token)
    db_session.commit()
    db_session.refresh(reset_token)

    confirm_password_reset(db_session, reset_token.token, new_pw)

    with pytest.raises(InvalidResetTokenError):
        confirm_password_reset(db_session, reset_token.token, another_pw)

    db_session.refresh(organiser)
    assert check_password_hash(organiser.password_hash, new_pw)
    assert not check_password_hash(organiser.password_hash, another_pw)


def test_ac008_an_expired_token_is_rejected_and_password_is_unchanged(db_session):
    old_pw = secrets.token_urlsafe(16)
    new_pw = secrets.token_urlsafe(16)
    organiser = signup_organiser(db_session, "george@example.com", old_pw)
    reset_token = PasswordResetToken(
        organiser_id=organiser.id,
        token=secrets.token_urlsafe(32),
        expires_at=datetime.now(UTC) - timedelta(hours=1),
    )
    db_session.add(reset_token)
    db_session.commit()
    db_session.refresh(reset_token)

    with pytest.raises(ExpiredResetTokenError):
        confirm_password_reset(db_session, reset_token.token, new_pw)

    db_session.refresh(organiser)
    assert check_password_hash(organiser.password_hash, old_pw)


def test_ac008_a_non_existent_token_is_rejected_and_password_is_unchanged(db_session):
    old_pw = secrets.token_urlsafe(16)
    new_pw = secrets.token_urlsafe(16)
    organiser = signup_organiser(db_session, "julia@example.com", old_pw)

    with pytest.raises(InvalidResetTokenError):
        confirm_password_reset(db_session, "tok-invalid-999", new_pw)

    db_session.refresh(organiser)
    assert check_password_hash(organiser.password_hash, old_pw)
