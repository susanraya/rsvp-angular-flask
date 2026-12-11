"""Integration tests for POST /events (US-005).

Covers AC-011 (successful creation with a generated public RSVP link, owned by the
caller) and AC-012 (validation errors for missing or invalid fields).
"""

from app import create_app

client = create_app().test_client()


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


def test_tc021_create_event_with_valid_data_returns_public_rsvp_link() -> None:
    """A signed-in organiser creating an event with valid fields receives an
    event owned by them with a generated public RSVP link, retrievable via
    GET /events."""
    email = "maria.organiser@example.com"
    pw = "Str0ngP@ss1!"
    tok = _signup_and_login(email, pw)

    create_response = client.post(
        "/events",
        json={
            "name": "Maria's Birthday Bash",
            "date": "2027-01-15T20:00:00",
            "place": "The Blue Hall, 12 Oak Street",
            "max_guests": 50,
        },
        headers={"Authorization": f"Bearer {tok}"},
    )

    assert create_response.status_code == 201
    create_body = create_response.get_json()
    assert create_body is not None
    assert create_body.get("name") == "Maria's Birthday Bash"
    assert create_body.get("public_rsvp_link")
    organiser_id = create_body.get("organiser_id")
    assert organiser_id
    rsvp_link = create_body.get("public_rsvp_link")

    events_response = client.get(
        "/events",
        headers={"Authorization": f"Bearer {tok}"},
    )
    assert events_response.status_code == 200
    events_body = events_response.get_json()
    assert events_body is not None
    events_list = events_body if isinstance(events_body, list) else events_body.get("events")
    assert events_list is not None
    matching = [e for e in events_list if e.get("name") == "Maria's Birthday Bash"]
    assert len(matching) == 1
    assert matching[0].get("organiser_id") == organiser_id
    assert matching[0].get("public_rsvp_link") == rsvp_link


def test_tc023_create_event_without_a_valid_session_is_rejected() -> None:
    """A request to create an event without any token, or with an expired or
    invalid one, is refused with an authentication error and no event is
    created."""
    email = "maria.organiser@example.com"
    pw = "Str0ngP@ss1!"
    tok = _signup_and_login(email, pw)

    event_payload = {
        "name": "Maria's Unauthorized Party",
        "date": "2027-01-15T20:00:00",
        "place": "The Blue Hall, 12 Oak Street",
        "max_guests": 50,
    }

    no_token_response = client.post("/events", json=event_payload)
    assert no_token_response.status_code == 401

    invalid_tok = "token-expired-999"
    invalid_token_response = client.post(
        "/events",
        json=event_payload,
        headers={"Authorization": f"Bearer {invalid_tok}"},
    )
    assert invalid_token_response.status_code == 401

    events_response = client.get(
        "/events",
        headers={"Authorization": f"Bearer {tok}"},
    )
    assert events_response.status_code == 200
    events_body = events_response.get_json()
    assert events_body is not None
    events_list = events_body if isinstance(events_body, list) else events_body.get("events")
    assert events_list is not None
    assert not any(e.get("name") == "Maria's Unauthorized Party" for e in events_list)


def test_tc024_create_event_with_blank_required_field_is_rejected() -> None:
    """Submitting a create-event request with a blank name does not create
    the event and the response identifies the missing name field."""
    email = "maria.organiser@example.com"
    pw = "Str0ngP@ss1!"
    tok = _signup_and_login(email, pw)

    create_response = client.post(
        "/events",
        json={
            "name": "",
            "date": "2027-01-15T20:00:00",
            "place": "The Blue Hall, 12 Oak Street",
            "max_guests": 50,
        },
        headers={"Authorization": f"Bearer {tok}"},
    )

    assert create_response.status_code == 422
    create_body = create_response.get_json()
    assert create_body is not None
    body_text = str(create_body).lower()
    assert "name" in body_text

    events_response = client.get(
        "/events",
        headers={"Authorization": f"Bearer {tok}"},
    )
    assert events_response.status_code == 200
    events_body = events_response.get_json()
    assert events_body is not None
    events_list = events_body if isinstance(events_body, list) else events_body.get("events")
    assert events_list is not None
    assert not any(
        e.get("place") == "The Blue Hall, 12 Oak Street" and e.get("max_guests") == 50
        for e in events_list
    )


def test_tc025_create_event_with_non_positive_max_guest_count_is_rejected() -> None:
    """Submitting a create-event request with a zero maximum guest count does
    not create the event and the response identifies the invalid field."""
    email = "maria.organiser@example.com"
    pw = "Str0ngP@ss1!"
    tok = _signup_and_login(email, pw)

    create_response = client.post(
        "/events",
        json={
            "name": "Maria's Garden Party",
            "date": "2027-03-02T15:00:00",
            "place": "Maria's Garden, 5 Elm Street",
            "max_guests": 0,
        },
        headers={"Authorization": f"Bearer {tok}"},
    )

    assert create_response.status_code == 422
    create_body = create_response.get_json()
    assert create_body is not None
    body_text = str(create_body).lower()
    assert "max_guests" in body_text or "max guests" in body_text

    events_response = client.get(
        "/events",
        headers={"Authorization": f"Bearer {tok}"},
    )
    assert events_response.status_code == 200
    events_body = events_response.get_json()
    assert events_body is not None
    events_list = events_body if isinstance(events_body, list) else events_body.get("events")
    assert events_list is not None
    assert not any(e.get("name") == "Maria's Garden Party" for e in events_list)


def test_tc026_create_event_with_non_numeric_max_guest_count_is_rejected() -> None:
    """Submitting a create-event request with a non-numeric maximum guest
    count does not create the event and the response identifies the invalid
    field."""
    email = "maria.organiser@example.com"
    pw = "Str0ngP@ss1!"
    tok = _signup_and_login(email, pw)

    create_response = client.post(
        "/events",
        json={
            "name": "Maria's Office Mixer",
            "date": "2027-04-10T18:00:00",
            "place": "Downtown Lounge, 9 King Street",
            "max_guests": "many",
        },
        headers={"Authorization": f"Bearer {tok}"},
    )

    assert create_response.status_code == 422
    create_body = create_response.get_json()
    assert create_body is not None
    body_text = str(create_body).lower()
    assert "max_guests" in body_text or "max guests" in body_text

    events_response = client.get(
        "/events",
        headers={"Authorization": f"Bearer {tok}"},
    )
    assert events_response.status_code == 200
    events_body = events_response.get_json()
    assert events_body is not None
    events_list = events_body if isinstance(events_body, list) else events_body.get("events")
    assert events_list is not None
    assert not any(e.get("name") == "Maria's Office Mixer" for e in events_list)
