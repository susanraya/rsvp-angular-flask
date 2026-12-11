# API Reference

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start endpoints -->
| Method | Path | Handler | Source | Summary |
|---|---|---|---|---|
| GET | /health | health | `backend/app/__init__.py:33` | Liveness probe, and the only view here that is not a stub. |
<!-- sdlc:auto:end endpoints -->

<!-- sdlc:auto:start drift -->
**Designed but missing:**

- DELETE /events/{id}/guests/{rsvp_id}
- GET /events
- GET /events/{id}
- GET /events/{id}/guests.csv
- GET /public/events/{public_token}
- PATCH /events/{id}
- POST /auth/login
- POST /auth/logout
- POST /auth/password-reset/confirm
- POST /auth/password-reset/request
- POST /auth/signup
- POST /events
- POST /events/{id}/cancel
- POST /public/events/{public_token}/rsvps
- POST /public/rsvps/cancel
<!-- sdlc:auto:end drift -->

<!-- sdlc:auto:start source -->
Generated from commit `c62338a`
<!-- sdlc:auto:end source -->
