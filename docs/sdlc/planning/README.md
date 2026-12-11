# Planning

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
### EPIC-001 · approved · source: planning:EPIC-001

Organisers create and access their own account using email and password, with email-based password reset.

Sign-in and session security are expressed as checkable outcomes: passwords are stored hashed, sessions expire, and signing out ends the session. Assumption: organiser auth is email + password with email-based password reset only; no social login and no multi-factor authentication are in scope for this MVP.

**Related:** US-001, US-002, US-003, US-004

### EPIC-002 · approved · source: planning:EPIC-002

Organisers create events with a name, date, place and maximum guest count, and can edit or cancel events they own.

Cancelling an event notifies affected guests by email via the transactional email provider.

**Related:** US-005, US-006, US-007

### EPIC-003 · approved · source: planning:EPIC-003

Each event has a public per-event link where guests, without any account, enter their name and email to RSVP.

The server enforces capacity and rejects a duplicate RSVP using the same email for the same event, and sends each guest a confirmation email. Assumption: confirmation emails are sent via a transactional email service (e.g. SendGrid/Postmark) requiring an API key; no SMS or other channels. There is no waitlist for full events.

**Related:** US-008, US-009, US-010, US-011

### EPIC-004 · approved · source: planning:EPIC-004

Guests cancel their own RSVP through a tokenised self-service link in their confirmation email, without logging in.

Cancelling frees a spot and reduces the event's running count. Assumption: cancellation is via a tokenised link rather than guest login.

**Related:** US-012

### EPIC-005 · approved · source: planning:EPIC-005

Organisers see each of their events' guest list and running attendee count, can remove a guest, and can export the list as CSV.

Removing a guest notifies that guest by email and frees a spot. Organiser access is limited to their own events. Assumption: a simple CSV guest-list export is included though not explicitly requested.

**Related:** US-013, US-014, US-015, US-016

### EPIC-006 · approved · source: planning:EPIC-006

The product is delivered as a responsive web app (no native mobile app), free to use, relying on a configured transactional email provider for all outbound email.

Guest personal data is kept private to the event's organiser with baseline GDPR-style handling. Assumptions surfaced: free with no payments or paid tiers; responsive web only; transactional email provider requiring an API key; no regional regulation named, so general-purpose GDPR-style handling is assumed; no waitlist for full events.

**Related:** US-017, US-018, US-019, US-020
<!-- sdlc:auto:end narrative -->
