"""Unit tests for app.email.service: dispatch through the configured
transactional email provider, and the failure logging that keeps a send
failure from blocking its triggering action."""

import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.database import Base
from app.email.service import (
    CANCELLATION,
    CONFIRMATION,
    NOTIFICATION,
    PLACEHOLDER_API_KEY,
    EmailDispatchError,
    send_cancellation_email,
    send_confirmation_email,
    send_email,
    send_removal_notification_email,
)
from app.models import EmailLog  # noqa: F401 -- registers the table on Base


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


def _ok_dispatch(api_key, to_email, subject, body):
    return None


def _invalid_key_dispatch(api_key, to_email, subject, body):
    raise EmailDispatchError(f"Provider API key {api_key} is invalid.")


def _unavailable_dispatch(api_key, to_email, subject, body):
    raise EmailDispatchError("The transactional email provider was unavailable.")


def test_ac039_sends_through_the_configured_provider_and_logs_success(db_session, monkeypatch):
    monkeypatch.setenv("SENDGRID_API_KEY", "a-real-looking-key")

    log = send_email(
        db_session,
        event_id="event-1",
        recipient_email="diego@example.com",
        email_type=CONFIRMATION,
        subject="subject",
        body="body",
        dispatch=_ok_dispatch,
    )

    assert log.status == "sent"
    assert log.channel == "email"
    assert log.failure_reason is None
    assert log.recipient_email == "diego@example.com"
    assert log.email_type == CONFIRMATION


def test_ac039_only_the_email_channel_is_ever_used(db_session, monkeypatch):
    monkeypatch.setenv("SENDGRID_API_KEY", "a-real-looking-key")

    log = send_email(
        db_session,
        event_id="event-1",
        recipient_email="guest@example.com",
        email_type=NOTIFICATION,
        subject="subject",
        body="body",
        dispatch=_ok_dispatch,
    )

    assert log.channel == "email"


def test_ac040_missing_api_key_logs_failure_and_does_not_raise(db_session, monkeypatch):
    monkeypatch.delenv("SENDGRID_API_KEY", raising=False)

    log = send_email(
        db_session,
        event_id="event-1",
        recipient_email="carlos@example.com",
        email_type=CONFIRMATION,
        subject="subject",
        body="body",
        dispatch=_ok_dispatch,
    )

    assert log.status == "failed"
    assert "missing" in log.failure_reason.lower() or "placeholder" in log.failure_reason.lower()


def test_ac040_placeholder_api_key_is_treated_as_missing(db_session, monkeypatch):
    monkeypatch.setenv("SENDGRID_API_KEY", PLACEHOLDER_API_KEY)

    log = send_email(
        db_session,
        event_id="event-1",
        recipient_email="carlos@example.com",
        email_type=CONFIRMATION,
        subject="subject",
        body="body",
        dispatch=_ok_dispatch,
    )

    assert log.status == "failed"
    assert "missing" in log.failure_reason.lower() or "placeholder" in log.failure_reason.lower()


def test_ac040_invalid_api_key_logs_failure_and_does_not_raise(db_session, monkeypatch):
    monkeypatch.setenv("SENDGRID_API_KEY", "bad-key-999")

    log = send_email(
        db_session,
        event_id="event-1",
        recipient_email="ingrid@example.com",
        email_type=CONFIRMATION,
        subject="subject",
        body="body",
        dispatch=_invalid_key_dispatch,
    )

    assert log.status == "failed"
    assert "bad-key-999" in log.failure_reason
    assert "invalid" in log.failure_reason.lower()


def test_ac040_unavailable_provider_logs_failure_and_does_not_raise(db_session, monkeypatch):
    monkeypatch.setenv("SENDGRID_API_KEY", "a-real-looking-key")

    log = send_email(
        db_session,
        event_id="event-1",
        recipient_email="fatima@example.com",
        email_type=CONFIRMATION,
        subject="subject",
        body="body",
        dispatch=_unavailable_dispatch,
    )

    assert log.status == "failed"
    assert "unavailable" in log.failure_reason.lower()


def test_ac040_failed_send_is_logged_even_though_nothing_raises_to_the_caller(
    db_session, monkeypatch
):
    monkeypatch.delenv("SENDGRID_API_KEY", raising=False)

    # send_email itself must never raise: the caller's action always proceeds.
    log = send_email(
        db_session,
        event_id="event-1",
        recipient_email="carlos@example.com",
        email_type=CONFIRMATION,
        subject="subject",
        body="body",
    )

    assert log.id is not None
    assert log.status == "failed"


def test_ac039_confirmation_cancellation_and_notification_helpers_log_their_type(
    db_session, monkeypatch
):
    monkeypatch.setenv("SENDGRID_API_KEY", "a-real-looking-key")

    confirmation = send_confirmation_email(
        db_session,
        event_id="event-1",
        event_name="Autumn Meetup",
        guest_name="Diego Alvarez",
        guest_email="diego@example.com",
        dispatch=_ok_dispatch,
    )
    cancellation = send_cancellation_email(
        db_session,
        event_id="event-2",
        event_name="Winter Social",
        guest_email="lucia@example.com",
        dispatch=_ok_dispatch,
    )
    notification = send_removal_notification_email(
        db_session,
        event_id="event-3",
        event_name="Spring Picnic",
        guest_email="nadia@example.com",
        dispatch=_ok_dispatch,
    )

    assert confirmation.email_type == CONFIRMATION
    assert confirmation.status == "sent"
    assert cancellation.email_type == CANCELLATION
    assert cancellation.status == "sent"
    assert notification.email_type == NOTIFICATION
    assert notification.status == "sent"
