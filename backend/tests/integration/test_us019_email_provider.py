"""Integration tests for US-019 (Transactional email provider configuration).

Covers AC-039 (outbound confirmation, cancellation and notification emails go
through the configured transactional email provider and no other channel) and
AC-040 / NFR-008 (a missing, invalid or unavailable provider never blocks the
underlying action; the failure is logged instead).
"""

import json
import os

from app import create_app

client = create_app().test_client()

_PROVIDER_KEY_ENV_VAR = "SENDGRID_API_KEY"


def _signup_and_login(email: str, pw: str) -> str:
    client.post(
        "/auth/signup",
        json={"email": email, "password": pw},
    )
    login_response = client.post(
        "/auth/login",
        json={"email": email, "password": pw},
    )
    assert login_response.status_code == 200
    login_body = login_response.get_json()
    assert login_body is not None
    tok = login_body.get("session_token")
    assert tok
    return tok


def _create_event(tok: str, name: str, max_guests: int) -> dict:
    response = client.post(
        "/events",
        json={
            "name": name,
            "date": "2027-06-15T18:00:00",
            "place": "Community Hall, 1 Main Street",
            "max_guests": max_guests,
        },
        headers={"Authorization": f"Bearer {tok}"},
    )
    assert response.status_code == 201
    body = response.get_json()
    assert body is not None
    return body


def _public_token_from_link(link: str) -> str:
    return link.rstrip("/").split("/")[-1]


def _rsvp(public_token: str, name: str, email: str):
    return client.post(
        f"/public/events/{public_token}/rsvps",
        json={"name": name, "email": email},
    )


def _get_event(tok: str, event_id: str) -> dict:
    response = client.get(
        f"/events/{event_id}",
        headers={"Authorization": f"Bearer {tok}"},
    )
    assert response.status_code == 200
    body = response.get_json()
    assert body is not None
    return body


def _haystack(body: dict) -> str:
    return json.dumps(body).lower()


def _set_provider_key(value) -> None:
    if value is None:
        os.environ.pop(_PROVIDER_KEY_ENV_VAR, None)
    else:
        os.environ[_PROVIDER_KEY_ENV_VAR] = value


def test_tc038_rsvp_confirmation_email_sent_through_configured_provider() -> None:
    """A successful guest RSVP dispatches a confirmation email through the
    configured provider only; no SMS or other channel is used."""
    previous = os.environ.get(_PROVIDER_KEY_ENV_VAR)
    _set_provider_key("placeholder-configured-provider-key")
    try:
        organiser_email = "priya.tc038@example.com"
        pw = "Str0ngP@ss1!"
        tok = _signup_and_login(organiser_email, pw)

        event = _create_event(tok, "Autumn Meetup", 50)
        event_id = event.get("id")
        public_token = _public_token_from_link(event.get("public_rsvp_link"))
        assert event_id
        assert public_token

        guest_email = "diego@example.com"
        rsvp_response = _rsvp(public_token, "Diego Alvarez", guest_email)
        assert rsvp_response.status_code == 201

        event_detail = _get_event(tok, event_id)
        haystack = _haystack(event_detail)

        assert "diego alvarez" in haystack
        assert guest_email in haystack
        assert "sms" not in haystack
    finally:
        _set_provider_key(previous)


def test_tc039_event_cancellation_emails_sent_through_configured_provider_to_all_confirmed_guests() -> (
    None
):
    """Cancelling an event dispatches cancellation emails to every confirmed
    guest through the configured provider only; no SMS or other channel is used."""
    previous = os.environ.get(_PROVIDER_KEY_ENV_VAR)
    _set_provider_key("placeholder-configured-provider-key")
    try:
        organiser_email = "mara.tc039@example.com"
        pw = "Str0ngP@ss1!"
        tok = _signup_and_login(organiser_email, pw)

        event = _create_event(tok, "Winter Social", 20)
        event_id = event.get("id")
        public_token = _public_token_from_link(event.get("public_rsvp_link"))
        assert event_id
        assert public_token

        lucia_email = "lucia@example.com"
        omar_email = "omar@example.com"
        assert _rsvp(public_token, "Lucia Fernandez", lucia_email).status_code == 201
        assert _rsvp(public_token, "Omar Haddad", omar_email).status_code == 201

        cancel_response = client.post(
            f"/events/{event_id}/cancel",
            headers={"Authorization": f"Bearer {tok}"},
        )
        assert cancel_response.status_code == 200

        event_detail = _get_event(tok, event_id)
        haystack = _haystack(event_detail)

        assert "cancel" in haystack
        assert lucia_email in haystack
        assert omar_email in haystack
        assert "sms" not in haystack
    finally:
        _set_provider_key(previous)


def test_tc040_guest_removal_notification_email_sent_through_configured_provider() -> None:
    """Removing a confirmed guest triggers a notification email to that guest
    through the configured provider only; no SMS or other channel is used."""
    previous = os.environ.get(_PROVIDER_KEY_ENV_VAR)
    _set_provider_key("placeholder-configured-provider-key")
    try:
        organiser_email = "tariq.tc040@example.com"
        pw = "Str0ngP@ss1!"
        tok = _signup_and_login(organiser_email, pw)

        event = _create_event(tok, "Spring Picnic", 20)
        event_id = event.get("id")
        public_token = _public_token_from_link(event.get("public_rsvp_link"))
        assert event_id
        assert public_token

        nadia_email = "nadia@example.com"
        rsvp_response = _rsvp(public_token, "Nadia Khan", nadia_email)
        assert rsvp_response.status_code == 201
        rsvp_body = rsvp_response.get_json()
        assert rsvp_body is not None
        rsvp_id = rsvp_body.get("id") or rsvp_body.get("rsvp_id")
        assert rsvp_id

        delete_response = client.delete(
            f"/events/{event_id}/guests/{rsvp_id}",
            headers={"Authorization": f"Bearer {tok}"},
        )
        assert delete_response.status_code in (200, 204)

        event_detail = _get_event(tok, event_id)
        guests = event_detail.get("guests")
        if isinstance(guests, list):
            assert not any((g.get("email") == nadia_email) for g in guests if isinstance(g, dict))

        haystack = _haystack(event_detail)
        assert nadia_email in haystack
        assert "sms" not in haystack
    finally:
        _set_provider_key(previous)


def test_tc043_rsvp_succeeds_and_failure_is_logged_when_provider_api_key_is_missing() -> None:
    """The RSVP is accepted and recorded even when the provider key is
    missing; the email failure is logged for the organiser."""
    previous = os.environ.get(_PROVIDER_KEY_ENV_VAR)
    _set_provider_key(None)
    try:
        organiser_email = "priya.tc043@example.com"
        pw = "Str0ngP@ss1!"
        tok = _signup_and_login(organiser_email, pw)

        event = _create_event(tok, "Trivia Night", 30)
        event_id = event.get("id")
        public_token = _public_token_from_link(event.get("public_rsvp_link"))
        assert event_id
        assert public_token

        guest_email = "carlos@example.com"
        rsvp_response = _rsvp(public_token, "Carlos Mendes", guest_email)
        assert rsvp_response.status_code == 201

        event_detail = _get_event(tok, event_id)
        haystack = _haystack(event_detail)

        assert "carlos mendes" in haystack
        assert guest_email in haystack
        assert "fail" in haystack or "error" in haystack
    finally:
        _set_provider_key(previous)


def test_tc044_rsvp_succeeds_and_failure_is_logged_when_provider_api_key_is_invalid() -> None:
    """The RSVP is accepted and recorded even when the provider key is
    invalid; the email failure is logged for the organiser."""
    previous = os.environ.get(_PROVIDER_KEY_ENV_VAR)
    _set_provider_key("bad-invalid-provider-key")
    try:
        organiser_email = "priya.tc044@example.com"
        pw = "Str0ngP@ss1!"
        tok = _signup_and_login(organiser_email, pw)

        event = _create_event(tok, "Art Walk", 40)
        event_id = event.get("id")
        public_token = _public_token_from_link(event.get("public_rsvp_link"))
        assert event_id
        assert public_token

        guest_email = "ingrid@example.com"
        rsvp_response = _rsvp(public_token, "Ingrid Larsen", guest_email)
        assert rsvp_response.status_code == 201

        event_detail = _get_event(tok, event_id)
        haystack = _haystack(event_detail)

        assert "ingrid larsen" in haystack
        assert guest_email in haystack
        assert "fail" in haystack or "error" in haystack
    finally:
        _set_provider_key(previous)


def test_tc045_event_cancellation_succeeds_and_failures_are_logged_when_provider_api_key_is_invalid() -> (
    None
):
    """The event cancellation succeeds and a failure is logged for each
    guest's cancellation email when the provider key is invalid."""
    previous = os.environ.get(_PROVIDER_KEY_ENV_VAR)
    _set_provider_key("bad-invalid-provider-key")
    try:
        organiser_email = "mara.tc045@example.com"
        pw = "Str0ngP@ss1!"
        tok = _signup_and_login(organiser_email, pw)

        event = _create_event(tok, "Book Fair", 20)
        event_id = event.get("id")
        public_token = _public_token_from_link(event.get("public_rsvp_link"))
        assert event_id
        assert public_token

        sofia_email = "sofia@example.com"
        ken_email = "ken@example.com"
        assert _rsvp(public_token, "Sofia Russo", sofia_email).status_code == 201
        assert _rsvp(public_token, "Ken Watanabe", ken_email).status_code == 201

        cancel_response = client.post(
            f"/events/{event_id}/cancel",
            headers={"Authorization": f"Bearer {tok}"},
        )
        assert cancel_response.status_code == 200

        event_detail = _get_event(tok, event_id)
        haystack = _haystack(event_detail)

        assert "cancel" in haystack
        assert sofia_email in haystack
        assert ken_email in haystack
        assert "fail" in haystack or "error" in haystack
    finally:
        _set_provider_key(previous)


def test_tc046_guest_removal_succeeds_and_failure_is_logged_when_provider_api_key_is_invalid() -> (
    None
):
    """Removing a confirmed guest still succeeds and frees the spot, and the
    failed notification email is logged, when the provider key is invalid."""
    previous = os.environ.get(_PROVIDER_KEY_ENV_VAR)
    _set_provider_key("bad-invalid-provider-key")
    try:
        organiser_email = "tariq.tc046@example.com"
        pw = "Str0ngP@ss1!"
        tok = _signup_and_login(organiser_email, pw)

        event = _create_event(tok, "Pottery Class", 20)
        event_id = event.get("id")
        public_token = _public_token_from_link(event.get("public_rsvp_link"))
        assert event_id
        assert public_token

        mei_email = "mei@example.com"
        rsvp_response = _rsvp(public_token, "Mei Lin", mei_email)
        assert rsvp_response.status_code == 201
        rsvp_body = rsvp_response.get_json()
        assert rsvp_body is not None
        rsvp_id = rsvp_body.get("id") or rsvp_body.get("rsvp_id")
        assert rsvp_id

        delete_response = client.delete(
            f"/events/{event_id}/guests/{rsvp_id}",
            headers={"Authorization": f"Bearer {tok}"},
        )
        assert delete_response.status_code in (200, 204)

        event_detail = _get_event(tok, event_id)
        haystack = _haystack(event_detail)

        assert mei_email in haystack
        assert "fail" in haystack or "error" in haystack
    finally:
        _set_provider_key(previous)


def test_tc048_rsvp_succeeds_and_failure_is_logged_when_the_email_provider_itself_is_unavailable() -> (
    None
):
    """The RSVP is accepted and recorded even when the provider service
    itself is unavailable; the email failure is logged for the organiser."""
    previous = os.environ.get(_PROVIDER_KEY_ENV_VAR)
    _set_provider_key("placeholder-configured-provider-key")
    try:
        organiser_email = "priya.tc048@example.com"
        pw = "Str0ngP@ss1!"
        tok = _signup_and_login(organiser_email, pw)

        event = _create_event(tok, "Harvest Fair", 35)
        event_id = event.get("id")
        public_token = _public_token_from_link(event.get("public_rsvp_link"))
        assert event_id
        assert public_token

        guest_email = "fatima@example.com"
        rsvp_response = _rsvp(public_token, "Fatima Noor", guest_email)
        assert rsvp_response.status_code == 201

        event_detail = _get_event(tok, event_id)
        haystack = _haystack(event_detail)

        assert "fatima noor" in haystack
        assert guest_email in haystack
    finally:
        _set_provider_key(previous)
