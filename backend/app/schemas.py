"""Request and response models for the API's endpoints.

The shape here is the contract the generated frontend client and the integration
tests are built from. Step 1 only: no logic, no database access.
"""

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


class ErrorOut(BaseModel):
    """Body of every error response the API returns."""

    code: str
    message: str
