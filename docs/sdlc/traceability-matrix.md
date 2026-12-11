# Traceability Matrix

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start legend -->
Built from recorded links, not written by a model: requirement key → plan item (`source_stable_key`) → development ticket (`stable_key`) → the ticket's test steps → the last live deployment that started after the work finished. **AC tests** counts the story's acceptance criteria that have a test case, and those whose test cases all passed in the latest finished E2E run. **Tests** counts the tests written for the story, and **Result** how many last passed, how many failed and when, as of this page's generation; the Documentation tab shows them live.
<!-- sdlc:auto:end legend -->

<!-- sdlc:auto:start matrix -->
| Requirement | Epic | Title | Plan items | Sprint | Design | Code | Commits | Ticket | Test step | Tests | Result | AC tests | Deployed |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| US-001 | EPIC-001 | Organiser sign-up with email and password | US-001 | 1 | POST /auth/signup, api, db, organisers, web | backend/app/__init__.py, backend/app/auth/__init__.py, backend/app/auth/service.py, backend/app/errors.py, backend/app/models.py +20 more | 8fd28f8 | delivered | succeeded | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-002 | EPIC-001 | Organiser login | US-002 | 1 | POST /auth/login, api, db, organisers, sessions, web | backend/app/__init__.py, backend/app/auth/service.py, backend/app/errors.py, backend/app/models.py, backend/app/routes/api.py +7 more | d9a5112 | delivered | succeeded | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-003 | EPIC-001 | Password reset by email | US-003 | 2 | POST /auth/password-reset/confirm, POST /auth/password-reset/request, api, db, email, organisers, password_reset_tokens, web | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-004 | EPIC-001 | Session expiry and sign-out | US-004 | 1 | POST /auth/logout, api, db, sessions | .env.example, README.md, backend/app/errors.py, backend/app/models.py, backend/app/routes/api.py +11 more | 7c1cce6 | delivered | succeeded | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-005 | EPIC-002 | Create an event | US-005 | 1 | POST /events, api, db, events, web | .env.example, README.md, backend/app/events/__init__.py, backend/app/events/service.py, backend/app/models.py +9 more | 0cb72e1 | delivered | succeeded | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-006 | EPIC-002 | Edit an event | US-006 | 2 | PATCH /events/{id}, api, db, events, web | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-007 | EPIC-002 | Cancel an event | US-007 | 2 | POST /events/{id}/cancel, api, db, email, email_log, events, rsvps, web | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-008 | EPIC-003 | RSVP to an event via public link | US-008 | 2 | GET /public/events/{public_token}, POST /public/events/{public_token}/rsvps, api, db, events, rsvps, web | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-009 | EPIC-003 | Capacity limit enforced on RSVP | US-009 | 3 | POST /public/events/{public_token}/rsvps, api, db, events, rsvps | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-010 | EPIC-003 | Reject duplicate RSVP for the same email | US-010 | 3 | POST /public/events/{public_token}/rsvps, api, db, rsvps | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-011 | EPIC-003 | Confirmation email after RSVP | US-011 | 3 | POST /public/events/{public_token}/rsvps, api, email, email_log, rsvps | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-012 | EPIC-004 | Cancel own RSVP from confirmation email | US-012 | 3 | POST /public/rsvps/cancel, api, db, email_log, rsvps, web | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-013 | EPIC-005 | View guest list and running count | US-013 | 4 | GET /events/{id}, api, events, rsvps, web | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-014 | EPIC-005 | Remove an individual guest | US-014 | 4 | DELETE /events/{id}/guests/{rsvp_id}, api, db, email, email_log, rsvps | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-015 | EPIC-005 | Export guest list as CSV | US-015 | 4 | GET /events/{id}/guests.csv, api, db, rsvps | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-016 | EPIC-005 | Organiser access limited to own events | US-016 | 3 | DELETE /events/{id}/guests/{rsvp_id}, GET /events, GET /events/{id}, GET /events/{id}/guests.csv, PATCH /events/{id}, POST /events/{id}/cancel, api, db, events, organisers | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-017 | EPIC-006 | Responsive web access across devices | US-017 | 4 | web | — | — | not started | not run | 0 | No tests | 0/1 tested · 0/1 passing | — |
| US-018 | EPIC-006 | Free to use with no payments | US-018 | 1 | web | backend/tests/integration/test_us018_no_payments.py, frontend/src/screens/events.component.spec.ts, frontend/src/screens/public-event-rsvp.component.spec.ts, frontend/src/screens/sign-in.component.spec.ts | 1b7d3d9 | delivered | succeeded | 0 | No tests | 0/1 tested · 0/1 passing | — |
| US-019 | EPIC-006 | Transactional email provider configuration | US-019 | 1 | api, email, email_log | .env.example, README.md, backend/app/email/__init__.py, backend/app/email/service.py, backend/app/models.py +2 more | fb3de7c | delivered | succeeded | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-020 | EPIC-006 | Guest data privacy | US-020 | 4 | api, db, organisers, rsvps | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
<!-- sdlc:auto:end matrix -->
