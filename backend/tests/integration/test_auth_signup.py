"""Integration tests for POST /auth/signup (US-001).

Covers AC-001 (valid signup), AC-002 (duplicate email), AC-003 (validation
failures for invalid email and weak password).
"""

import secrets

from app import create_app

client = create_app().test_client()


def test_tc007_signup_with_valid_email_and_password_creates_account() -> None:
    """A new account is created and the same credentials can be used to sign in,
    without any response ever exposing the plain-text password."""
    email = "alice@example.com"
    pw = "Str0ngP@ss9"

    signup_response = client.post(
        "/auth/signup",
        json={"email": email, "password": pw},
    )

    assert signup_response.status_code in (200, 201)
    signup_body = signup_response.get_json()
    assert signup_body is not None
    body_text = str(signup_body)
    assert pw not in body_text

    login_response = client.post(
        "/auth/login",
        json={"email": email, "password": pw},
    )

    assert login_response.status_code == 200
    login_body = login_response.get_json()
    assert login_body is not None
    assert pw not in str(login_body)


def test_tc009_signup_with_already_registered_email_is_rejected() -> None:
    """A second signup with an existing email does not create a duplicate account
    and the original account is untouched."""
    email = "alice2@example.com"
    original_pw = "Str0ngP@ss1"
    other_pw = secrets.token_urlsafe(16) + "Aa1!"

    first_signup = client.post(
        "/auth/signup",
        json={"email": email, "password": original_pw},
    )
    assert first_signup.status_code in (200, 201)

    duplicate_signup = client.post(
        "/auth/signup",
        json={"email": email, "password": other_pw},
    )

    assert duplicate_signup.status_code in (400, 409, 422)
    duplicate_body = duplicate_signup.get_json()
    assert duplicate_body is not None

    login_response = client.post(
        "/auth/login",
        json={"email": email, "password": original_pw},
    )

    assert login_response.status_code == 200


def test_tc011_signup_with_invalid_email_format_is_rejected() -> None:
    """An invalid email format fails validation and no account is created."""
    email = "not-an-email"
    pw = "Str0ngP@ss9"

    response = client.post(
        "/auth/signup",
        json={"email": email, "password": pw},
    )

    assert response.status_code in (400, 422)
    body = response.get_json()
    assert body is not None

    login_response = client.post(
        "/auth/login",
        json={"email": email, "password": pw},
    )
    assert login_response.status_code != 200


def test_tc012_signup_with_weak_password_is_rejected() -> None:
    """A password below the minimum requirements fails validation and no account
    is created."""
    email = "erin@example.com"
    pw = "12345"

    response = client.post(
        "/auth/signup",
        json={"email": email, "password": pw},
    )

    assert response.status_code in (400, 422)
    body = response.get_json()
    assert body is not None

    login_response = client.post(
        "/auth/login",
        json={"email": email, "password": pw},
    )
    assert login_response.status_code != 200
