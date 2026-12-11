<!-- sdlc:auto:start adr -->
# ADR-0002: Use Flask 3.0 for Backend

Status: Accepted  
Date: 2026-12-11

## Context and Problem Statement

Which Backend technology does the project use? Decided in architecture v1.

## Considered Options

- Flask 3.0
- FastAPI
- Django

## Decision Outcome

Chosen option: Flask 3.0, because Approved stack. Flask 3.0 serves the REST API, runs the atomic RSVP transaction, and dispatches SendGrid email; Werkzeug (bundled) provides password hashing so no extra crypto library is needed.

## Consequences

Flask is unopinionated, so session handling and validation are built explicitly, but that keeps the dependency surface tiny for an MVP.
<!-- sdlc:auto:end adr -->