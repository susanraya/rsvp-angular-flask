"""Views for the auth blueprint."""

from flask_openapi3 import APIBlueprint

from app.auth.service import (
    EmailAlreadyRegisteredError,
    ExpiredResetTokenError,
    InvalidResetTokenError,
    confirm_password_reset,
    request_password_reset,
    signup_organiser,
)
from app.database import SessionLocal
from app.errors import (
    EMAIL_ALREADY_REGISTERED,
    PASSWORD_RESET_INVALID_TOKEN,
    PASSWORD_RESET_TOKEN_EXPIRED,
)
from app.schemas import (
    ErrorOut,
    PasswordResetConfirmRequest,
    PasswordResetConfirmResponse,
    PasswordResetRequestRequest,
    PasswordResetRequestResponse,
    SignupRequest,
    SignupResponse,
)

bp = APIBlueprint("auth", __name__)


@bp.post(
    "/auth/signup",
    responses={201: SignupResponse, 409: ErrorOut, 422: ErrorOut},
)
def post_auth_signup(body: SignupRequest):
    """Create an organiser account; rejects duplicate email and weak passwords."""
    with SessionLocal() as db:
        try:
            organiser = signup_organiser(db, body.email, body.password)
        except EmailAlreadyRegisteredError:
            return EMAIL_ALREADY_REGISTERED, 409

        response = SignupResponse(
            organiser_id=organiser.id,
            email=organiser.email,
            session_token=None,
            message="Account created. Please sign in.",
        )

    return response.model_dump(), 201


@bp.post(
    "/auth/password-reset/request",
    responses={200: PasswordResetRequestResponse},
)
def post_auth_password_reset_request(body: PasswordResetRequestRequest):
    """Send a time-limited reset link; always returns the same message to avoid disclosing
    account existence."""
    with SessionLocal() as db:
        request_password_reset(db, body.email)

    response = PasswordResetRequestResponse(
        message="If an account exists for this email, a password reset link has been sent.",
    )
    return response.model_dump(), 200


@bp.post(
    "/auth/password-reset/confirm",
    responses={200: PasswordResetConfirmResponse, 400: ErrorOut, 422: ErrorOut},
)
def post_auth_password_reset_confirm(body: PasswordResetConfirmRequest):
    """Set a new password using a valid, unused reset token; invalidates the token."""
    with SessionLocal() as db:
        try:
            confirm_password_reset(db, body.token, body.new_password)
        except ExpiredResetTokenError:
            return PASSWORD_RESET_TOKEN_EXPIRED, 400
        except InvalidResetTokenError:
            return PASSWORD_RESET_INVALID_TOKEN, 400

    response = PasswordResetConfirmResponse(
        message="Your password has been reset. You can now log in.",
    )
    return response.model_dump(), 200
