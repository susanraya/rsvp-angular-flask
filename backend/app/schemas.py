"""Request and response models for the API's endpoints.

The shape here is the contract the generated frontend client and the integration
tests are built from. Step 1 only: no logic, no database access.
"""

from datetime import datetime

from pydantic import BaseModel, EmailStr, Field


class SignupRequest(BaseModel):
    """Body of POST /auth/signup."""

    email: EmailStr
    password: str = Field(
        min_length=8,
        max_length=72,
        description="Minimum 8 characters.",
    )


class SignupResponse(BaseModel):
    """Successful result of POST /auth/signup.

    `session_token` is set when the new account is signed in immediately; it is
    omitted (null) when the caller is instead directed to sign in separately.
    """

    organiser_id: str
    email: EmailStr
    session_token: str | None = None
    message: str


class LoginRequest(BaseModel):
    """Body of POST /auth/login.

    No format or length constraints: a malformed or empty email/password must still
    reach the service and come back as the same generic invalid-credentials error,
    never a validation error that would hint at which field was wrong.
    """

    email: str
    password: str


class LoginResponse(BaseModel):
    """Successful result of POST /auth/login."""

    session_token: str


class LogoutResponse(BaseModel):
    """Successful result of POST /auth/logout."""

    message: str


class ErrorOut(BaseModel):
    """Body of every error response the API returns."""

    code: str
    message: str


class PasswordResetRequestRequest(BaseModel):
    """Body of POST /auth/password-reset/request."""

    email: EmailStr


class PasswordResetRequestResponse(BaseModel):
    """Successful result of POST /auth/password-reset/request.

    Returned identically whether or not the email belongs to a registered account, so
    account existence is never disclosed (AC-007).
    """

    message: str


class PasswordResetConfirmRequest(BaseModel):
    """Body of POST /auth/password-reset/confirm."""

    token: str
    new_password: str = Field(
        min_length=8,
        max_length=72,
        description="Minimum 8 characters.",
    )


class PasswordResetConfirmResponse(BaseModel):
    """Successful result of POST /auth/password-reset/confirm."""

    message: str


class EventCreateRequest(BaseModel):
    """Body of POST /events.

    `max_guests` must be a positive whole number; a non-numeric or non-positive
    value fails validation with a field-level message (AC-012).
    """

    name: str = Field(min_length=1, description="Required; blank is rejected.")
    date: datetime
    place: str = Field(min_length=1, description="Required; blank is rejected.")
    max_guests: int = Field(gt=0)


class EventOut(BaseModel):
    """Successful result of POST /events: the created event, owned by the caller,
    with its generated public RSVP link."""

    id: str
    organiser_id: str
    name: str
    date: datetime
    place: str
    max_guests: int
    public_rsvp_link: str
