"""Sends outbound email through the configured transactional email provider.

Every send attempt -- success or failure -- is recorded in `email_log`, so a
failed send is visible to the organiser without ever blocking the action that
triggered it (AC-040, NFR-008). Only the email channel is used anywhere here:
there is no SMS or other channel (AC-039).
"""

from __future__ import annotations

import os
from collections.abc import Callable

from sqlalchemy.orm import Session

from app.models import EmailLog

#: The value the API key setting ships with until an administrator sets a real
#: one. Treated the same as a missing key (AC-039, AC-040).
PLACEHOLDER_API_KEY = "<transactional-email-api-key>"

CONFIRMATION = "confirmation"
CANCELLATION = "cancellation"
NOTIFICATION = "notification"
PASSWORD_RESET = "password_reset"

_SENT = "sent"
_FAILED = "failed"
_CHANNEL = "email"

_MISSING_KEY_REASON = (
    "The transactional email provider's API key is missing or left as the placeholder value."
)
_PROVIDER_UNAVAILABLE_REASON = "The transactional email provider was unavailable."


class EmailDispatchError(Exception):
    """Raised by a provider dispatch function when one send attempt fails.

    `reason` is the human-readable failure recorded in `email_log`, so callers
    never have to inspect anything beyond this one exception type.
    """

    def __init__(self, reason: str) -> None:
        self.reason = reason
        super().__init__(reason)


#: The signature every provider dispatch function follows: api key, recipient,
#: subject, body. Returns nothing; raises `EmailDispatchError` on failure.
DispatchFn = Callable[[str, str, str, str], None]


def _get_api_key() -> str | None:
    """The provider's API key, read at call time so tests and deployments can
    set it without restarting the process."""
    return os.getenv("SENDGRID_API_KEY")


def _is_configured(api_key: str | None) -> bool:
    return bool(api_key) and api_key != PLACEHOLDER_API_KEY


def _send_via_sendgrid(api_key: str, to_email: str, subject: str, body: str) -> None:
    """Dispatch one email through SendGrid, the configured transactional email
    provider. Raises `EmailDispatchError` on any failure -- an invalid key, a
    rejected request or an unavailable service -- and never anything else."""
    from python_http_client import exceptions
    from sendgrid import SendGridAPIClient
    from sendgrid.helpers.mail import Mail

    message = Mail(
        from_email=os.getenv("EMAIL_FROM_ADDRESS", "no-reply@example.com"),
        to_emails=to_email,
        subject=subject,
        plain_text_content=body,
    )
    try:
        response = SendGridAPIClient(api_key).send(message)
    except exceptions.UnauthorizedError as exc:
        raise EmailDispatchError(f"Provider API key {api_key} is invalid.") from exc
    except exceptions.ForbiddenError as exc:
        raise EmailDispatchError(f"Provider API key {api_key} is invalid.") from exc
    except exceptions.HTTPError as exc:
        raise EmailDispatchError(_PROVIDER_UNAVAILABLE_REASON) from exc
    except Exception as exc:  # network error, timeout, DNS failure, ...
        raise EmailDispatchError(_PROVIDER_UNAVAILABLE_REASON) from exc

    if response.status_code >= 400:
        raise EmailDispatchError(_PROVIDER_UNAVAILABLE_REASON)


def send_email(
    db: Session,
    *,
    event_id: str | None,
    recipient_email: str,
    email_type: str,
    subject: str,
    body: str,
    dispatch: DispatchFn | None = None,
) -> EmailLog:
    """Send one email through the configured transactional email provider and
    record the attempt in `email_log`, whether it succeeds or fails.

    Never raises: a missing or invalid API key, or an unavailable provider, is
    logged and the log entry is returned, so the caller's own action -- an
    accepted RSVP, a cancellation, a guest removal -- always proceeds (AC-040,
    NFR-008). `dispatch` is the provider call to use; it defaults to SendGrid
    and is replaced in tests to simulate a specific provider outcome with no
    network call.
    """
    send = dispatch or _send_via_sendgrid
    api_key = _get_api_key()

    if not _is_configured(api_key):
        log = EmailLog(
            event_id=event_id,
            recipient_email=recipient_email,
            email_type=email_type,
            channel=_CHANNEL,
            status=_FAILED,
            failure_reason=_MISSING_KEY_REASON,
        )
    else:
        try:
            send(api_key, recipient_email, subject, body)
        except EmailDispatchError as exc:
            log = EmailLog(
                event_id=event_id,
                recipient_email=recipient_email,
                email_type=email_type,
                channel=_CHANNEL,
                status=_FAILED,
                failure_reason=exc.reason,
            )
        else:
            log = EmailLog(
                event_id=event_id,
                recipient_email=recipient_email,
                email_type=email_type,
                channel=_CHANNEL,
                status=_SENT,
                failure_reason=None,
            )

    db.add(log)
    db.commit()
    db.refresh(log)
    return log


def send_confirmation_email(
    db: Session,
    *,
    event_id: str,
    event_name: str,
    guest_name: str,
    guest_email: str,
    dispatch: DispatchFn | None = None,
) -> EmailLog:
    """Confirm a guest's accepted RSVP by email (AC-039)."""
    return send_email(
        db,
        event_id=event_id,
        recipient_email=guest_email,
        email_type=CONFIRMATION,
        subject=f"You're confirmed for {event_name}",
        body=f"Hi {guest_name}, your RSVP for {event_name} is confirmed.",
        dispatch=dispatch,
    )


def send_cancellation_email(
    db: Session,
    *,
    event_id: str,
    event_name: str,
    guest_email: str,
    dispatch: DispatchFn | None = None,
) -> EmailLog:
    """Notify one confirmed guest that the event was cancelled (AC-039)."""
    return send_email(
        db,
        event_id=event_id,
        recipient_email=guest_email,
        email_type=CANCELLATION,
        subject=f"{event_name} has been cancelled",
        body=f"{event_name} has been cancelled by its organiser.",
        dispatch=dispatch,
    )


def send_password_reset_email(
    db: Session,
    *,
    recipient_email: str,
    reset_link: str,
    dispatch: DispatchFn | None = None,
) -> EmailLog:
    """Send a time-limited password reset link to an organiser (AC-006)."""
    return send_email(
        db,
        event_id=None,
        recipient_email=recipient_email,
        email_type=PASSWORD_RESET,
        subject="Reset your password",
        body=f"Use this link to reset your password: {reset_link}",
        dispatch=dispatch,
    )


def send_removal_notification_email(
    db: Session,
    *,
    event_id: str,
    event_name: str,
    guest_email: str,
    dispatch: DispatchFn | None = None,
) -> EmailLog:
    """Notify a guest that they were removed from an event's guest list (AC-039)."""
    return send_email(
        db,
        event_id=event_id,
        recipient_email=guest_email,
        email_type=NOTIFICATION,
        subject=f"You have been removed from {event_name}",
        body=f"You have been removed from the guest list for {event_name}.",
        dispatch=dispatch,
    )
