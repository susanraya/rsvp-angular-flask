"""Integration tests for POST /auth/login (US-002).

Covers AC-004 (successful sign-in with correct credentials) and AC-005 (generic
invalid-credentials response for incorrect email or password, missing fields, or an
unregistered account).
"""

from app import create_app

client = create_app().test_client()


def test_tc029_successful_login_issues_session_and_grants_access() -> None:
    """Correct credentials authenticate the organiser, issue a session token, and
    that token grants access to their own events, confirming dashboard access."""
    email = "alice.organiser@example.com"
    pw = "Str0ngP@ss1!"

    signup_response = client.post(
        "/auth/signup",
        json={"email": email, "password": pw},
    )
    assert signup_response.status_code in (200, 201)

    login_response = client.post(
        "/auth/login",
        json={"email": email, "password": pw},
    )

    assert login_response.status_code == 200
    login_body = login_response.get_json()
    assert login_body is not None
    tok = login_body.get("session_token")
    assert tok

    events_response = client.get(
        "/events",
        headers={"Authorization": f"Bearer {tok}"},
    )

    assert events_response.status_code == 200
    events_body = events_response.get_json()
    assert events_body is not None
    assert isinstance(events_body, list) or isinstance(events_body.get("events"), list)


def test_tc031_login_with_wrong_password_is_rejected_generically() -> None:
    """An incorrect password for an existing account fails login with a single
    generic message and no session token is issued."""
    email = "carol.organiser@example.com"
    pw = "RightPass!23"
    wrong_pw = "WrongPass!99"

    signup_response = client.post(
        "/auth/signup",
        json={"email": email, "password": pw},
    )
    assert signup_response.status_code in (200, 201)

    response = client.post(
        "/auth/login",
        json={"email": email, "password": wrong_pw},
    )

    assert response.status_code == 401
    body = response.get_json()
    assert body is not None
    assert "session_token" not in body


def test_tc032_login_with_unregistered_email_matches_wrong_password_response() -> None:
    """An email with no account produces the identical generic response as a wrong
    password on a real account, revealing nothing about whether the account exists."""
    existing_email = "carol.organiser@example.com"
    existing_pw = "RightPass!23"
    wrong_pw = "WrongPass!99"
    nonexistent_email = "doesntexist@example.com"

    client.post(
        "/auth/signup",
        json={"email": existing_email, "password": existing_pw},
    )

    wrong_password_response = client.post(
        "/auth/login",
        json={"email": existing_email, "password": wrong_pw},
    )
    unregistered_response = client.post(
        "/auth/login",
        json={"email": nonexistent_email, "password": wrong_pw},
    )

    assert unregistered_response.status_code == wrong_password_response.status_code == 401
    assert unregistered_response.get_json() == wrong_password_response.get_json()
    assert "session_token" not in unregistered_response.get_json()


def test_tc033_login_with_missing_password_is_rejected_generically() -> None:
    """Submitting a login request with no password fails with the same kind of
    generic message and does not sign the organiser in."""
    email = "erin.organiser@example.com"
    pw = "ErinPass!8"

    signup_response = client.post(
        "/auth/signup",
        json={"email": email, "password": pw},
    )
    assert signup_response.status_code in (200, 201)

    response = client.post(
        "/auth/login",
        json={"email": email, "password": ""},
    )

    assert response.status_code == 401
    body = response.get_json()
    assert body is not None
    assert "session_token" not in body


def test_tc036_login_with_missing_email_is_rejected_generically() -> None:
    """Submitting a login request with no email fails with the same generic
    invalid-credentials message used for a wrong password, and no session token
    is issued."""
    email = "frank.organiser@example.com"
    pw = "FrankPass!4"
    wrong_pw = "WrongPass!99"

    signup_response = client.post(
        "/auth/signup",
        json={"email": email, "password": pw},
    )
    assert signup_response.status_code in (200, 201)

    wrong_password_response = client.post(
        "/auth/login",
        json={"email": email, "password": wrong_pw},
    )
    missing_email_response = client.post(
        "/auth/login",
        json={"email": "", "password": pw},
    )

    assert missing_email_response.status_code == wrong_password_response.status_code == 401
    assert missing_email_response.get_json() == wrong_password_response.get_json()
    assert "session_token" not in missing_email_response.get_json()
