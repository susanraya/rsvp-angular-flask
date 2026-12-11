# Architecture

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
## Overview

### ARCH-OVERVIEW · approved · source: architecture:summary

Lightweight RSVP app on an approved stack: Angular 22 SPA, Flask 3.0 API, PostgreSQL 16, SendGrid email, deployed on AWS at near-free scale.

Organisers sign up/sign in with email+password; API issues an opaque server-side session token returned in the login body and sent as Authorization: Bearer on every call (no cookies, since SPA and API are on separate origins). Organisers manage only their own events, each with a public tokenised RSVP link. Guests RSVP without an account; PostgreSQL enforces capacity and per-event email uniqueness under concurrency via transactions and a unique constraint. Confirmation, reset, cancellation and guest-removal emails go via SendGrid; email failures are logged without blocking the underlying action.

### ARCH-COMP-WEB · approved · source: architecture:components:web

Angular 22 SPA serving both the organiser dashboard and public guest pages.

Organiser dashboard: sign-up, login, event CRUD, guest list, CSV export. Public pages: guest RSVP and cancellation, no login required. Responsive across phone, tablet, desktop. Stores the session token client-side and sends it as a Bearer header on authenticated calls.

**Related:** ARCH-COMP-API

### ARCH-COMP-API · approved · source: architecture:components:api

Flask 3.0 REST API handling auth, event management, public RSVP intake, and email dispatch.

Responsibilities: authentication via opaque session tokens; event management with ownership checks; public RSVP intake enforcing capacity and duplicate-email rules; tokenised RSVP cancellation; guest list and CSV export; outbound email dispatch via SendGrid with failure logging (failures do not block the underlying action).

**Related:** ARCH-COMP-DB, ARCH-COMP-EMAIL

### ARCH-COMP-DB · approved · source: architecture:components:db

PostgreSQL 16 provides durable storage and enforces the app's two hard invariants.

Stores organisers, events, RSVPs, session tokens, reset tokens, and email logs. Enforces event capacity and per-event email uniqueness through transactions (row locking) plus unique constraints, correct under concurrent submissions.

**Related:** ARCH-COMP-API

### ARCH-COMP-EMAIL · approved · source: architecture:components:email

SendGrid delivers all transactional email for the app via a single API key.

Sends RSVP confirmations with cancel links, password-reset links, event-cancellation notices, and guest-removal notices. Delivery failures are logged (email_log entity) rather than blocking the triggering action.

**Related:** ARCH-COMP-API

### ARCH-CRIT-RSVP · approved · source: architecture:critical_paths:guest_rsvp

Guest RSVP path enforces capacity and email-uniqueness atomically under concurrency.

Guest submits name and email on a public event page. API validates input, then in a single transaction: locks the event row, re-counts confirmed RSVPs, rejects if full or if the email already has a confirmed RSVP (unique constraint as final guard), otherwise inserts the RSVP and sends a confirmation email. Two near-simultaneous submissions for the last spot are serialised so only one succeeds.

**Related:** ARCH-COMP-API, ARCH-COMP-DB, ARCH-COMP-EMAIL

### ARCH-CRIT-AUTH · approved · source: architecture:critical_paths:organiser_login

Organiser login issues an opaque bearer token; every subsequent request is scoped to the owning organiser.

Organiser logs in with email and password; API verifies the password hash, creates a session row with an opaque token and expiry, and returns the token in the response body. Subsequent requests send Authorization: Bearer <token>; API resolves the session, enforces expiry, and scopes every event/guest query to the owning organiser.

**Related:** ARCH-COMP-API, ARCH-COMP-DB

### ARCH-DATA-MODEL · approved · source: architecture:entities

Five entities back the app: organisers, events, rsvps, sessions, password_reset_tokens, and an email_log.

organisers(id, email, password_hash, created_at); events(id, organiser_id, name, event_date, place, max_guests, status, public_token, created_at); rsvps(id, event_id, guest_name, guest_email, status, cancel_token, created_at, cancelled_at); sessions(id, organiser_id, token_hash, expires_at, created_at); password_reset_tokens(id, organiser_id, token_hash, expires_at, used_at, created_at); email_log(id, event_id, recipient, email_type, status, error_detail, created_at).

**Related:** ARCH-COMP-DB

### ARCH-API-SURFACE · approved · source: architecture:endpoints

13 REST endpoints cover auth, owned-event management, and public guest RSVP/cancellation.

Auth: POST /auth/signup (rejects duplicate email/weak passwords); POST /auth/login (issues opaque token); POST /auth/logout (revokes session); POST /auth/password-reset/request (always returns the same message to avoid account-existence disclosure); POST /auth/password-reset/confirm (consumes a valid unused token). Events (owner-scoped): POST /events; GET /events (with confirmed counts); GET /events/{id} (with guest list and count); PATCH /events/{id} (refuses max below current confirmed count); POST /events/{id}/cancel (emails all confirmed guests); GET /events/{id}/guests.csv (headers only if empty); DELETE /events/{id}/guests/{rsvp_id} (frees spot, emails guest). Public: GET /public/events/{public_token} (shows unavailable if cancelled/missing); POST /public/events/{public_token}/rsvps (atomic capacity+uniqueness enforcement, sends confirmation); POST /public/rsvps/cancel (frees the spot).

**Related:** ARCH-COMP-API, ARCH-CRIT-RSVP, ARCH-CRIT-AUTH

### ARCH-DEPLOY-TOPOLOGY · approved · source: architecture:deployment_nodes

All-AWS deployment: static SPA on S3/CloudFront, API on App Runner, database on RDS, email via SendGrid SaaS.

Angular SPA host: S3 static website served over CloudFront (static Angular 22 build). Flask API: AWS App Runner (or single EC2/ECS task), Python 3.12 with gunicorn + Flask 3.0. PostgreSQL: Amazon RDS for PostgreSQL 16. SendGrid: external SaaS transactional email API.

**Related:** ARCH-COMP-WEB, ARCH-COMP-API, ARCH-COMP-DB, ARCH-COMP-EMAIL

### ARCH-TECH-FRONTEND · approved · source: architecture:technology_decisions:frontend

Angular 22 approved for the SPA over React and Vue.

Rationale: delivers the responsive organiser dashboard and public RSVP pages as a single SPA with built-in HttpClient for Bearer-token calls and reactive forms for validation. Alternatives considered: React, Vue.

**Related:** ARCH-COMP-WEB

### ARCH-TECH-BACKEND · approved · source: architecture:technology_decisions:backend

Flask 3.0 approved for the REST API over FastAPI and Django.

Rationale: serves the REST API, runs the atomic RSVP transaction, and dispatches SendGrid email; Werkzeug (bundled) provides password hashing so no extra crypto library is needed. Alternatives considered: FastAPI, Django.

**Related:** ARCH-COMP-API

### ARCH-TECH-DB · approved · source: architecture:technology_decisions:database

PostgreSQL 16 approved over MySQL and SQLite.

Rationale: enforces the two hard rules — never exceed max guests and never the same email twice per event — via SELECT FOR UPDATE and a partial unique index, correct under concurrency. Alternatives considered: MySQL, SQLite.

**Related:** ARCH-COMP-DB, ARCH-CRIT-RSVP

### ARCH-TECH-CLOUD · approved · source: architecture:technology_decisions:cloud

AWS approved as the deploy target over Render and Fly.io.

Rationale: S3/CloudFront host the SPA, App Runner the API, RDS the database, all near-free at hundreds of organisers, with KMS encryption at rest and TLS in transit for guest PII. Alternatives considered: Render, Fly.io.

**Related:** ARCH-DEPLOY-TOPOLOGY
<!-- sdlc:auto:end narrative -->

<!-- sdlc:auto:start building-blocks -->
## Building Block View

| ID | Name | Technology | Responsibility | Depends on |
|---|---|---|---|---|
| web | Angular SPA | Angular 22 | Organiser dashboard (sign-up, login, event CRUD, guest list, CSV export) and public guest RSVP/cancellation pages; responsive across phone, tablet and desktop; stores the session token and sends it as a Bearer header. | api |
| api | Flask REST API | Flask 3.0 | Authentication with opaque session tokens, event management, public RSVP intake with capacity and duplicate enforcement, tokenised RSVP cancellation, guest list and CSV export, ownership checks, and outbound email dispatch via SendGrid with failure logging. | db, email |
| db | PostgreSQL Database | PostgreSQL 16 | Durable storage of organisers, events, RSVPs, session tokens, reset tokens and email logs; enforces capacity and per-event email uniqueness through transactions and unique constraints. | — |
| email | SendGrid Transactional Email | SendGrid | Delivers RSVP confirmations with cancel links, password-reset links, event-cancellation notices and guest-removal notices via a single API key. | — |

```mermaid
graph TD
  c_web["Angular SPA"]
  c_api["Flask REST API"]
  c_db["PostgreSQL Database"]
  c_email["SendGrid Transactional Email"]
  c_web --> c_api
  c_api --> c_db
  c_api --> c_email
```
<!-- sdlc:auto:end building-blocks -->

<!-- sdlc:auto:start runtime -->
## Runtime View

### Guest RSVP under capacity and uniqueness

A guest submits name and email on a public event page. The API validates input, then in a single transaction locks the event row, re-counts confirmed RSVPs, rejects if full or if the email already has a confirmed RSVP (unique constraint as the final guard), otherwise inserts the RSVP and sends a confirmation email. Two near-simultaneous submissions for the last spot are serialised so only one succeeds.

- **Components:** web, api, db, email
- **Modules:** rsvp_routes, rsvp_service, event_repository, email_service, validators
- **Key functions:** create_rsvp(public_token, name, email), reserve_spot_atomic(event_id, name, email), send_confirmation_email(rsvp), validate_rsvp_input(name, email)

```mermaid
sequenceDiagram
  participant G as Guest Browser
  participant A as Flask API
  participant D as PostgreSQL
  participant E as SendGrid
  G->>A: POST /public/events/{token}/rsvps name+email
  A->>A: validate input
  A->>D: BEGIN - lock event row FOR UPDATE
  A->>D: count confirmed rsvps vs max_guests
  alt full
    A->>D: ROLLBACK
    A-->>G: 409 event is full
  else duplicate email
    A->>D: INSERT hits unique constraint
    A->>D: ROLLBACK
    A-->>G: 409 email already RSVPd
  else accepted
    A->>D: INSERT rsvp status confirmed, COMMIT
    A->>E: send confirmation with cancel link
    alt email fails
      A->>D: log email failure
    end
    A-->>G: 201 RSVP confirmed
  end
```

### Organiser login and authenticated access

An organiser logs in with email and password. The API verifies the password hash, creates a session row with an opaque token and expiry, and returns the token in the body. Subsequent requests send Authorization: Bearer <token>; the API resolves the session, enforces expiry, and scopes every event/guest query to the owning organiser.

- **Components:** web, api, db
- **Modules:** auth_routes, auth_service, session_repository, organiser_repository, auth_middleware
- **Key functions:** login(email, password), create_session(organiser_id), resolve_session(bearer_token), require_owner(organiser_id, event_id)

```mermaid
sequenceDiagram
  participant B as Angular SPA
  participant A as Flask API
  participant D as PostgreSQL
  B->>A: POST /auth/login email+password
  A->>D: fetch organiser by email
  A->>A: verify password hash
  alt invalid
    A-->>B: 401 invalid email or password
  else valid
    A->>D: INSERT session token hash + expiry
    A-->>B: 200 token in body
    B->>B: store token
    B->>A: GET /events Authorization Bearer token
    A->>D: resolve session - check expiry
    A->>D: select events where organiser_id = me
    A-->>B: 200 own events only
  end
```
<!-- sdlc:auto:end runtime -->

<!-- sdlc:auto:start deployment-view -->
## Deployment View

| Name | Service | Runtime | Scaling | Environment |
|---|---|---|---|---|
| Angular SPA host | S3 static website served over CloudFront | Static Angular 22 build | CDN edge, effectively unlimited | dev |
| Flask API | AWS App Runner (or single EC2/ECS task) | Python 3.12 with gunicorn + Flask 3.0 | 1 small instance, scale to a few on load | dev |
| PostgreSQL | Amazon RDS for PostgreSQL 16 | PostgreSQL 16 | Single db.t-class instance, storage autoscaling | dev |
| SendGrid | SendGrid transactional email API | SaaS | Provider-managed | dev |

| Source | Target | Protocol |
|---|---|---|
| Angular SPA host | Flask API | HTTPS |
| Flask API | PostgreSQL | TLS (PostgreSQL wire protocol) |
| Flask API | SendGrid | HTTPS |

```mermaid
graph LR
  n_Angular_SPA_host["Angular SPA host<br/>S3 static website served over CloudFront"]
  n_Flask_API["Flask API<br/>AWS App Runner (or single EC2/ECS task)"]
  n_PostgreSQL["PostgreSQL<br/>Amazon RDS for PostgreSQL 16"]
  n_SendGrid["SendGrid<br/>SendGrid transactional email API"]
  n_Angular_SPA_host -->|"HTTPS"| n_Flask_API
  n_Flask_API -->|"TLS (PostgreSQL wire protocol)"| n_PostgreSQL
  n_Flask_API -->|"HTTPS"| n_SendGrid
```
<!-- sdlc:auto:end deployment-view -->

<!-- sdlc:auto:start decisions -->
## Architecture Decisions

| Layer | Choice | ADR |
|---|---|---|
| Frontend | Angular | [ADR-0001](adr/frontend.md) |
| Backend | Flask 3.0 | [ADR-0002](adr/backend.md) |
| Database | PostgreSQL 16 | [ADR-0003](adr/database.md) |
| Cloud | AWS | [ADR-0004](adr/cloud.md) |
<!-- sdlc:auto:end decisions -->

<!-- sdlc:auto:start links -->
## Related Documents

- [Data Model](data-model.md)
- [API Specification](api/openapi.yaml)
- [Architecture Decision Records](adr/README.md)
<!-- sdlc:auto:end links -->
