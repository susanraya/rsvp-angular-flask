"""Integration tests for US-018 (Free to use with no payments).

Covers AC-038: signing up, creating events, RSVPing and cancelling an event never
present a charge, payment step, billing detail or paid tier.
"""

from app import create_app

client = create_app().test_client()

_FORBIDDEN_KEYWORDS = (
    "payment",
    "billing",
    "charge",
    "card",
    "invoice",
    "subscription",
    "price",
    "amount",
    "currency",
    "plan",
    "tier",
    "refund",
)


def _assert_no_billing_fields(body: dict) -> None:
    def _walk(value) -> None:
        if isinstance(value, dict):
            for key, inner in value.items():
                lowered = str(key).lower()
                for keyword in _FORBIDDEN_KEYWORDS:
                    assert keyword not in lowered, f"unexpected billing-related field: {key}"
                _walk(inner)
        elif isinstance(value, list):
            for item in value:
                _walk(item)

    _walk(body)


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


def test_tc016_signup_response_contains_no_payment_or_billing_data() -> None:
    """Creating an account never requires or returns any payment, billing or
    charge information."""
    email = "ben@example.com"
    pw = "Str0ngP@ss2"

    response = client.post(
        "/auth/signup",
        json={"email": email, "password": pw},
    )

    assert response.status_code == 201
    body = response.get_json()
    assert body is not None
    _assert_no_billing_fields(body)


def test_tc017_event_creation_response_contains_no_payment_or_billing_data() -> None:
    """Creating an event never requires or returns any payment, billing or
    charge information."""
    email = "carla@example.com"
    pw = "Str0ngP@ss1!"
    tok = _signup_and_login(email, pw)

    response = client.post(
        "/events",
        json={
            "name": "Team Offsite",
            "date": "2027-02-10T09:00:00",
            "place": "Head Office, Main Conference Room",
            "max_guests": 15,
        },
        headers={"Authorization": f"Bearer {tok}"},
    )

    assert response.status_code == 201
    body = response.get_json()
    assert body is not None
    assert body.get("public_rsvp_link")
    assert body.get("organiser_id")
    _assert_no_billing_fields(body)


def test_tc018_guest_rsvp_response_contains_no_payment_or_billing_data() -> None:
    """A guest RSVPing to an event never encounters a charge, payment step or
    billing requirement."""
    email = "carla@example.com"
    pw = "Str0ngP@ss1!"
    tok = _signup_and_login(email, pw)

    create_response = client.post(
        "/events",
        json={
            "name": "Team Offsite",
            "date": "2027-02-10T09:00:00",
            "place": "Head Office, Main Conference Room",
            "max_guests": 15,
        },
        headers={"Authorization": f"Bearer {tok}"},
    )
    assert create_response.status_code == 201
    create_body = create_response.get_json()
    assert create_body is not None
    public_rsvp_link = create_body.get("public_rsvp_link")
    assert public_rsvp_link
    public_token = public_rsvp_link.rstrip("/").split("/")[-1]

    rsvp_response = client.post(
        f"/public/events/{public_token}/rsvps",
        json={"name": "Dina", "email": "dina@example.com"},
    )

    assert rsvp_response.status_code == 201
    rsvp_body = rsvp_response.get_json()
    assert rsvp_body is not None
    _assert_no_billing_fields(rsvp_body)


def test_tc020_cancelling_an_event_never_charges_or_bills_the_organiser() -> None:
    """Cancelling an owned event never results in a charge, refund request or
    billing detail requirement."""
    email = "carla@example.com"
    pw = "Str0ngP@ss1!"
    tok = _signup_and_login(email, pw)

    create_response = client.post(
        "/events",
        json={
            "name": "Team Offsite",
            "date": "2027-02-10T09:00:00",
            "place": "Head Office, Main Conference Room",
            "max_guests": 15,
        },
        headers={"Authorization": f"Bearer {tok}"},
    )
    assert create_response.status_code == 201
    create_body = create_response.get_json()
    assert create_body is not None
    event_id = create_body.get("id")
    public_rsvp_link = create_body.get("public_rsvp_link")
    assert event_id
    assert public_rsvp_link
    public_token = public_rsvp_link.rstrip("/").split("/")[-1]

    rsvp_response = client.post(
        f"/public/events/{public_token}/rsvps",
        json={"name": "Dina", "email": "dina@example.com"},
    )
    assert rsvp_response.status_code == 201

    cancel_response = client.post(
        f"/events/{event_id}/cancel",
        headers={"Authorization": f"Bearer {tok}"},
    )

    assert cancel_response.status_code == 200
    cancel_body = cancel_response.get_json()
    assert cancel_body is not None
    _assert_no_billing_fields(cancel_body)
