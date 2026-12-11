"""Error codes the API's endpoints return.

Each constant is the body an endpoint sends for that error (paired with its HTTP
status on the route's `responses` map) using the shared `ErrorOut` model.
"""

EMAIL_ALREADY_REGISTERED = {
    "code": "EMAIL_ALREADY_REGISTERED",
    "message": "An account with this email already exists.",
}

INVALID_CREDENTIALS = {
    "code": "INVALID_CREDENTIALS",
    "message": "Invalid email or password.",
}

UNAUTHORIZED = {
    "code": "UNAUTHORIZED",
    "message": "Session is missing, invalid, or expired. Please log in again.",
}

PASSWORD_RESET_INVALID_TOKEN = {
    "code": "PASSWORD_RESET_INVALID_TOKEN",
    "message": "This password reset link is invalid or has already been used.",
}

PASSWORD_RESET_TOKEN_EXPIRED = {
    "code": "PASSWORD_RESET_TOKEN_EXPIRED",
    "message": "This password reset link has expired.",
}
