"""Integration tests for sign-out and session expiry (US-004).

Covers AC-009 (sign-out ends the session) and AC-010 (session expires after its
configured inactivity period).
"""

import time

from app import create_app

client = create_app().test_client()


def test_tc001_sign_out_revokes_the_session_token() -> None:
    """After logout, the session token can no longer be used to reach organiser
    endpoints."""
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

    logout_response = client.post(
        "/auth/logout",
        headers={"Authorization": f"Bearer {tok}"},
    )
    assert logout_response.status_code in (200, 204)

    reuse_response = client.get(
        "/events",
        headers={"Authorization": f"Bearer {tok}"},
    )
    assert reuse_response.status_code == 401


def test_tc003_logging_out_an_already_revoked_session_fails() -> None:
    """Calling logout again with a token that was already revoked returns an
    error instead of a false success, and the session stays revoked."""
    email = "alice.organiser@example.com"
    pw = "Str0ngP@ss1!"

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

    first_logout_response = client.post(
        "/auth/logout",
        headers={"Authorization": f"Bearer {tok}"},
    )
    assert first_logout_response.status_code in (200, 204)

    second_logout_response = client.post(
        "/auth/logout",
        headers={"Authorization": f"Bearer {tok}"},
    )
    assert second_logout_response.status_code == 401

    reuse_response = client.get(
        "/events",
        headers={"Authorization": f"Bearer {tok}"},
    )
    assert reuse_response.status_code == 401


def test_tc004_session_expires_after_the_configured_inactivity_period() -> None:
    """Once the session's configured inactivity period elapses without any
    calls, the token is no longer accepted on organiser endpoints."""
    email = "bob.organiser@example.com"
    pw = "Str0ngP@ss1!"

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

    immediate_response = client.get(
        "/events",
        headers={"Authorization": f"Bearer {tok}"},
    )
    assert immediate_response.status_code == 200

    time.sleep(130)

    expired_response = client.get(
        "/events",
        headers={"Authorization": f"Bearer {tok}"},
    )
    assert expired_response.status_code == 401


def test_tc006_session_remains_valid_before_the_expiry_threshold_is_reached() -> None:
    """A call made just before the configured inactivity period elapses still
    succeeds, confirming expiry only applies once the full period is reached."""
    email = "dan.organiser@example.com"
    pw = "Str0ngP@ss1!"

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

    time.sleep(110)

    response = client.get(
        "/events",
        headers={"Authorization": f"Bearer {tok}"},
    )
    assert response.status_code == 200
