# API Reference

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start endpoints -->
| Method | Path | Handler | Source | Summary |
|---|---|---|---|---|
| GET | /health | health | `backend/app/__init__.py:37` | Liveness probe, and the only view here that is not a stub. |
| POST | /auth/login | post_auth_login | `backend/app/routes/api.py:37` | Authenticate and issue an opaque session token in the body. |
| POST | /auth/logout | post_auth_logout | `backend/app/routes/api.py:51` | Revoke the current session token server-side. |
| POST | /auth/password-reset/confirm | post_auth_password_reset_confirm | `backend/app/routes/api.py:75` | Set a new password using a valid, unused reset token; invalidates the token. |
| POST | /auth/password-reset/request | post_auth_password_reset_request | `backend/app/routes/api.py:68` | Send a time-limited reset link; always returns the same message to avoid disclosing |
| GET | /events | get_events | `backend/app/routes/api.py:112` | List only the caller's own events with confirmed counts. |
| POST | /events | post_events | `backend/app/routes/api.py:81` | Create an event owned by the caller and generate its public RSVP link. |
| GET | /events/{id} | get_events_by_id | `backend/app/routes/api.py:122` | Get one owned event with guest list and running count. |
| PATCH | /events/{id} | patch_events_by_id | `backend/app/routes/api.py:132` | Edit an owned event; refuses a max below current confirmed count. |
| POST | /events/{id}/cancel | post_events_by_id_cancel | `backend/app/routes/api.py:142` | Cancel an owned event after confirmation; emails all confirmed guests. |
| GET | /events/{id}/guests.csv | get_events_by_id_guests_csv | `backend/app/routes/api.py:152` | Download the owned event's confirmed guest list as CSV (headers only if empty). |
| DELETE | /events/{id}/guests/{rsvp_id} | delete_events_by_id_guests_by_rsvp_id | `backend/app/routes/api.py:163` | — |
| GET | /public/events/{public_token} | get_public_events_by_public_token | `backend/app/routes/api.py:175` | Public event view for guests; shows unavailable if cancelled or missing. |
| POST | /public/events/{public_token}/rsvps | post_public_events_by_public_token_rsvps | `backend/app/routes/api.py:185` | — |
| POST | /public/rsvps/cancel | post_public_rsvps_cancel | `backend/app/routes/api.py:194` | Cancel an RSVP via its tokenised link, freeing the spot. |
<!-- sdlc:auto:end endpoints -->

<!-- sdlc:auto:start drift -->
**Designed but missing:**

- POST /auth/signup
<!-- sdlc:auto:end drift -->

<!-- sdlc:auto:start source -->
Generated from commit `085219f`
<!-- sdlc:auto:end source -->
