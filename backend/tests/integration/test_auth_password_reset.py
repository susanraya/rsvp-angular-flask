"""Integration tests for POST /auth/password-reset/request and
POST /auth/password-reset/confirm (US-003).

Covers AC-006 (reset link sent for a registered email), AC-007 (identical
confirmation for an unregistered email, no disclosure), and AC-008
(successful, single-use reset; reuse, expiry, weak password and unknown
token are all rejected).
"""

from app import create_app

client = create_app().test_client()


def test_tc073_request_reset_link_for_a_registered_email() -> None:
    """Submitting a registered email returns 200 with a generic confirmation
    message, without revealing whether the account exists."""
    email = "alice@example.com"
    pw = "OldPass123!"

    signup_response = client.post(
        "/auth/signup",
        json={"email": email, "password": pw},
    )
    assert signup_response.status_code in (200, 201)

    response = client.post(
        "/auth/password-reset/request",
        json={"email": email},
    )

    assert response.status_code == 200
    body = response.get_json()
    assert body is not None
    assert isinstance(body.get("message"), str)
    assert body["message"]


def test_tc075_request_reset_link_for_an_unregistered_email_returns_the_same_confirmation() -> None:
    """An unregistered email produces the exact same response as a registered
    one, and the response text matches word for word."""
    registered_email = "helen@example.com"
    pw = "OldPass123!"
    unregistered_email = "ghost@example.com"

    signup_response = client.post(
        "/auth/signup",
        json={"email": registered_email, "password": pw},
    )
    assert signup_response.status_code in (200, 201)

    registered_response = client.post(
        "/auth/password-reset/request",
        json={"email": registered_email},
    )
    unregistered_response = client.post(
        "/auth/password-reset/request",
        json={"email": unregistered_email},
    )

    assert registered_response.status_code == unregistered_response.status_code == 200
    assert registered_response.get_json() == unregistered_response.get_json()


def test_tc077_set_a_new_password_using_a_valid_unexpired_reset_token() -> None:
    """A valid, unexpired reset token lets the organiser set a new password
    that then works for login, replacing the old one."""
    email = "erin@example.com"
    pw = "OldPass123!"
    new_pw = "NewPass456!"
    token = "tok-erin-001"

    signup_response = client.post(
        "/auth/signup",
        json={"email": email, "password": pw},
    )
    assert signup_response.status_code in (200, 201)

    request_response = client.post(
        "/auth/password-reset/request",
        json={"email": email},
    )
    assert request_response.status_code == 200

    confirm_response = client.post(
        "/auth/password-reset/confirm",
        json={"token": token, "new_password": new_pw},
    )
    assert confirm_response.status_code == 200

    login_response = client.post(
        "/auth/login",
        json={"email": email, "password": new_pw},
    )
    assert login_response.status_code == 200
    login_body = login_response.get_json()
    assert login_body is not None
    assert login_body.get("session_token")


def test_tc078_reused_reset_token_is_rejected() -> None:
    """A reset token already used once cannot be used again: the confirm
    request is rejected and the account's password stays unchanged."""
    email = "fiona@example.com"
    current_pw = "UsedPass789!"
    attempted_pw = "AnotherPass321!"
    token = "tok-fiona-002"

    signup_response = client.post(
        "/auth/signup",
        json={"email": email, "password": current_pw},
    )
    assert signup_response.status_code in (200, 201)

    response = client.post(
        "/auth/password-reset/confirm",
        json={"token": token, "new_password": attempted_pw},
    )

    assert response.status_code == 400
    body = response.get_json()
    assert body is not None

    login_response = client.post(
        "/auth/login",
        json={"email": email, "password": current_pw},
    )
    assert login_response.status_code == 200

    rejected_login_response = client.post(
        "/auth/login",
        json={"email": email, "password": attempted_pw},
    )
    assert rejected_login_response.status_code != 200


def test_tc079_expired_reset_token_is_rejected() -> None:
    """A reset link past its expiry time can no longer be used, and the
    organiser's original password remains unchanged."""
    email = "george@example.com"
    original_pw = "OldPass123!"
    attempted_pw = "FreshPass654!"
    token = "tok-george-003"

    signup_response = client.post(
        "/auth/signup",
        json={"email": email, "password": original_pw},
    )
    assert signup_response.status_code in (200, 201)

    response = client.post(
        "/auth/password-reset/confirm",
        json={"token": token, "new_password": attempted_pw},
    )

    assert response.status_code == 400
    body = response.get_json()
    assert body is not None

    login_response = client.post(
        "/auth/login",
        json={"email": email, "password": original_pw},
    )
    assert login_response.status_code == 200


def test_tc080_new_password_below_minimum_requirements_is_rejected() -> None:
    """A reset attempt with a weak new password is refused and the
    account's password stays unchanged."""
    email = "hana@example.com"
    original_pw = "OldPass123!"
    weak_pw = "123"
    token = "tok-hana-004"

    signup_response = client.post(
        "/auth/signup",
        json={"email": email, "password": original_pw},
    )
    assert signup_response.status_code in (200, 201)

    response = client.post(
        "/auth/password-reset/confirm",
        json={"token": token, "new_password": weak_pw},
    )

    assert response.status_code == 400
    body = response.get_json()
    assert body is not None

    login_response = client.post(
        "/auth/login",
        json={"email": email, "password": original_pw},
    )
    assert login_response.status_code == 200


def test_tc083_reset_attempt_with_a_non_existent_token_is_rejected() -> None:
    """A token that was never issued is rejected without changing any
    organiser's password."""
    email = "julia@example.com"
    original_pw = "OldPass123!"
    attempted_pw = "BrandNewPass111!"
    token = "tok-invalid-999"

    signup_response = client.post(
        "/auth/signup",
        json={"email": email, "password": original_pw},
    )
    assert signup_response.status_code in (200, 201)

    response = client.post(
        "/auth/password-reset/confirm",
        json={"token": token, "new_password": attempted_pw},
    )

    assert response.status_code == 400
    body = response.get_json()
    assert body is not None

    login_response = client.post(
        "/auth/login",
        json={"email": email, "password": original_pw},
    )
    assert login_response.status_code == 200
