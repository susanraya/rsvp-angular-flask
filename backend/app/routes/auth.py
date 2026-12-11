"""Views for the auth blueprint."""

from flask_openapi3 import APIBlueprint

from app.auth.service import EmailAlreadyRegisteredError, signup_organiser
from app.database import SessionLocal
from app.errors import EMAIL_ALREADY_REGISTERED
from app.schemas import ErrorOut, SignupRequest, SignupResponse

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
