# Planning

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
### EPIC-001 · approved · source: planning:EPIC-001

Organisers create and access their own account with email and password, including email-based password reset, hashed password storage, and session expiry/sign-out.

Goal: enable organiser self-service account creation and secure sign-in. Assumption stated: auth is email + password with email-based password reset only; no social login and no multi-factor authentication are in scope for this MVP.

**Related:** US-001, US-002, US-003, US-004

### EPIC-002 · approved · source: planning:EPIC-002

Organisers create events with name, date, place and max guest count, and can edit or cancel events they own, with cancellation triggering guest email notification.

Goal: give organisers full lifecycle control (create/edit/cancel) over their own events. Cancelling an event notifies affected guests by email via the transactional email provider.

**Related:** US-005, US-006, US-007

### EPIC-003 · approved · source: planning:EPIC-003

Guests RSVP via a public per-event link without an account; the server enforces capacity, rejects duplicate RSVPs by email per event, and sends a confirmation email.

Goal: provide account-free public RSVP with server-side capacity and duplicate-email enforcement, plus guest confirmation email. Assumption stated: confirmation emails are sent via a transactional email service (e.g. SendGrid/Postmark) requiring an API key credential; no SMS or other channels; no waitlist for full events.

**Related:** US-008, US-009, US-010, US-011

### EPIC-004 · approved · source: planning:EPIC-004

Guests cancel their own RSVP via a tokenised self-service link from their confirmation email, without logging in, freeing a spot.

Goal: let guests self-cancel without an account. Assumption stated: cancellation is via a tokenised link rather than guest login.

**Related:** US-012

### EPIC-005 · approved · source: planning:EPIC-005

Organisers view their guest list and running count, remove individual guests (notifying them by email), export the list as CSV, and access is limited to events they own.

Goal: give organisers visibility and management of their own guest lists with strict per-organiser data scoping. Assumption stated: a simple CSV guest-list export is included though not explicitly requested.

**Related:** US-013, US-014, US-015, US-016

### EPIC-006 · approved · source: planning:EPIC-006

The product is a free, responsive web app (no native mobile app) relying on a configured transactional email provider for all outbound email, with guest data kept private to the owning organiser under baseline GDPR-style handling.

Goal: platform-level non-functional commitments covering device responsiveness, no payments, email provider configuration/failure handling, and guest data privacy. Assumptions surfaced: free with no payments or paid tiers; responsive web only; transactional email provider requiring an API key; no regional regulation named so general-purpose GDPR-style handling is assumed; no waitlist for full events.

**Related:** US-017, US-018, US-019, US-020

### SPRINT-1 · approved · source: planning:Sprint 1

Sprint 1 goal: organiser auth foundation (sign-up, login, session expiry/sign-out), event creation, and SendGrid provider configuration.

Capacity 20, plan v1. Items mapped from the sprint goal text: US-001 sign-up (5 pts, backend-agent), US-002 login (3 pts, backend-agent), US-004 session expiry/sign-out (3 pts, backend-agent), US-005 create event (5 pts, backend-agent), US-019 transactional email provider configuration (3 pts, devops-agent). Sum of mapped points: 19 of 20 capacity.

**Related:** US-001, US-002, US-004, US-005, US-019

### SPRINT-2 · approved · source: planning:Sprint 2

Sprint 2 goal: password reset, event edit/cancel, and the public guest RSVP submission flow.

Capacity 20, plan v1. Items mapped from the sprint goal text: US-003 password reset (5 pts, backend-agent), US-006 edit event (3 pts, backend-agent), US-007 cancel event (5 pts, backend-agent), US-008 RSVP via public link (5 pts, backend-agent). Sum of mapped points: 18 of 20 capacity.

**Related:** US-003, US-006, US-007, US-008

### SPRINT-3 · approved · source: planning:Sprint 3

Sprint 3 goal: capacity enforcement, duplicate-email rejection, RSVP confirmation email, guest self-cancellation, and organiser-scoped access control.

Capacity 20, plan v1. Items mapped from the sprint goal text: US-009 capacity limit (5 pts, backend-agent), US-010 reject duplicate RSVP (3 pts, backend-agent), US-011 confirmation email (3 pts, integration-agent), US-012 guest self-cancellation (5 pts, backend-agent), US-016 organiser-scoped access control (3 pts, security-agent). Sum of mapped points: 19 of 20 capacity.

**Related:** US-009, US-010, US-011, US-012, US-016

### SPRINT-4 · approved · source: planning:Sprint 4

Sprint 4 goal: guest list visibility, guest removal, CSV export, responsive layout, and guest data privacy.

Capacity 20, plan v1. Items mapped from the sprint goal text: US-013 view guest list/count (3 pts, frontend-agent), US-014 remove guest (3 pts, backend-agent), US-015 export CSV (2 pts, backend-agent), US-017 responsive layout (3 pts, frontend-agent), US-020 guest data privacy (2 pts, security-agent). Sum of mapped points: 13 of 20 capacity. Note: US-018 (free to use, no payments, 1 pt, frontend-agent) and EPIC items appear in the plan's item list but are not referenced by any sprint goal text, so no sprint assignment is recorded for it here.

**Related:** US-013, US-014, US-015, US-017, US-020
<!-- sdlc:auto:end narrative -->
