"""Views for API.

Endpoints the approved API spec declares without naming a component that owns them.

Every view is a stub returning a placeholder. The shape comes from the approved
API spec; the behaviour does not exist yet.
"""

from flask import request
from flask_openapi3 import APIBlueprint
from pydantic import BaseModel

from app.auth.service import InvalidCredentialsError, login_organiser
from app.database import SessionLocal
from app.errors import INVALID_CREDENTIALS, UNAUTHORIZED
from app.events.service import build_public_rsvp_link, create_event
from app.schemas import (
    ErrorOut,
    EventCreateRequest,
    EventOut,
    LoginRequest,
    LoginResponse,
    LogoutResponse,
)
from app.sessions.service import (
    InvalidSessionError,
    authenticate_request,
    extract_bearer_token,
    revoke_session,
)
from app.stubs import not_implemented

bp = APIBlueprint("api", __name__)


@bp.post("/auth/login", responses={200: LoginResponse, 401: ErrorOut})
def post_auth_login(body: LoginRequest):
    """Authenticate and issue an opaque session token in the body."""
    with SessionLocal() as db:
        try:
            session = login_organiser(db, body.email, body.password)
        except InvalidCredentialsError:
            return INVALID_CREDENTIALS, 401

        response = LoginResponse(session_token=session.token)

    return response.model_dump(), 200


@bp.post("/auth/logout", responses={200: LogoutResponse, 401: ErrorOut})
def post_auth_logout():
    """Revoke the current session token server-side.

    The token to revoke is the caller's own Authorization bearer, never a body field.
    """
    token = extract_bearer_token(request.headers.get("Authorization"))

    with SessionLocal() as db:
        try:
            revoke_session(db, token)
        except InvalidSessionError:
            return UNAUTHORIZED, 401

    return LogoutResponse(message="Signed out.").model_dump(), 200


@bp.post("/auth/password-reset/request")
def post_auth_password_reset_request() -> dict[str, str]:
    """Send a time-limited reset link; always returns the same message to avoid disclosing
    account existence."""
    return not_implemented("POST /auth/password-reset/request")


@bp.post("/auth/password-reset/confirm")
def post_auth_password_reset_confirm() -> dict[str, str]:
    """Set a new password using a valid, unused reset token; invalidates the token."""
    return not_implemented("POST /auth/password-reset/confirm")


@bp.post("/events", responses={201: EventOut, 401: ErrorOut, 422: ErrorOut})
def post_events(body: EventCreateRequest):
    """Create an event owned by the caller and generate its public RSVP link."""
    with SessionLocal() as db:
        try:
            session = authenticate_request(db, request.headers.get("Authorization"))
        except InvalidSessionError:
            return UNAUTHORIZED, 401

        event = create_event(
            db,
            organiser_id=session.organiser_id,
            name=body.name,
            date=body.date,
            place=body.place,
            max_guests=body.max_guests,
        )

        response = EventOut(
            id=event.id,
            organiser_id=event.organiser_id,
            name=event.name,
            date=event.date,
            place=event.place,
            max_guests=event.max_guests,
            public_rsvp_link=build_public_rsvp_link(event.public_token),
        )

    return response.model_dump(), 201


@bp.get("/events")
def get_events() -> dict[str, str]:
    """List only the caller's own events with confirmed counts."""
    return not_implemented("GET /events")


class GetEventsByIdPath(BaseModel):
    id: str


@bp.get("/events/<id>")
def get_events_by_id(path: GetEventsByIdPath) -> dict[str, str]:
    """Get one owned event with guest list and running count."""
    return not_implemented("GET /events/{id}")


class PatchEventsByIdPath(BaseModel):
    id: str


@bp.patch("/events/<id>")
def patch_events_by_id(path: PatchEventsByIdPath) -> dict[str, str]:
    """Edit an owned event; refuses a max below current confirmed count."""
    return not_implemented("PATCH /events/{id}")


class PostEventsByIdCancelPath(BaseModel):
    id: str


@bp.post("/events/<id>/cancel")
def post_events_by_id_cancel(path: PostEventsByIdCancelPath) -> dict[str, str]:
    """Cancel an owned event after confirmation; emails all confirmed guests."""
    return not_implemented("POST /events/{id}/cancel")


class GetEventsByIdGuestsCsvPath(BaseModel):
    id: str


@bp.get("/events/<id>/guests.csv")
def get_events_by_id_guests_csv(path: GetEventsByIdGuestsCsvPath) -> dict[str, str]:
    """Download the owned event's confirmed guest list as CSV (headers only if empty)."""
    return not_implemented("GET /events/{id}/guests.csv")


class DeleteEventsByIdGuestsByRsvpIdPath(BaseModel):
    id: str
    rsvp_id: str


@bp.delete("/events/<id>/guests/<rsvp_id>")
def delete_events_by_id_guests_by_rsvp_id(
    path: DeleteEventsByIdGuestsByRsvpIdPath,
) -> dict[str, str]:
    """Remove a confirmed guest from an owned event, free the spot and email the guest."""
    return not_implemented("DELETE /events/{id}/guests/{rsvp_id}")


class GetPublicEventsByPublicTokenPath(BaseModel):
    public_token: str


@bp.get("/public/events/<public_token>")
def get_public_events_by_public_token(path: GetPublicEventsByPublicTokenPath) -> dict[str, str]:
    """Public event view for guests; shows unavailable if cancelled or missing."""
    return not_implemented("GET /public/events/{public_token}")


class PostPublicEventsByPublicTokenRsvpsPath(BaseModel):
    public_token: str


@bp.post("/public/events/<public_token>/rsvps")
def post_public_events_by_public_token_rsvps(
    path: PostPublicEventsByPublicTokenRsvpsPath,
) -> dict[str, str]:
    """Record a guest RSVP, enforcing capacity and per-event email uniqueness atomically, then
    send a confirmation email."""
    return not_implemented("POST /public/events/{public_token}/rsvps")


@bp.post("/public/rsvps/cancel")
def post_public_rsvps_cancel() -> dict[str, str]:
    """Cancel an RSVP via its tokenised link, freeing the spot."""
    return not_implemented("POST /public/rsvps/cancel")
