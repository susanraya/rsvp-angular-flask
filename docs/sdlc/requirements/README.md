# Product Requirements

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
## Summary

### REQ-TECH-STACK · approved · source: requirements:technology_stack

Technology stack approved by the product owner; design must use exactly these choices, no substitutions.

Backend: Flask 3.0. Frontend: Angular 22. Database: PostgreSQL 16 -- chosen because the data model is a handful of related tables (organisers, events, guests/RSVPs) and two rules (max-guest cap, duplicate-email-per-event) depend on the database enforcing counting and uniqueness exactly via unique constraints and transactions, so two simultaneous RSVPs for the last spot can't both succeed. Cloud: AWS -- chosen as the platform's hosting target for cheap, reliable hosting of the web app, PostgreSQL, and outbound email, staying near-free at hundreds of organisers; deploys without custom work.

### REQ-SERVICES · approved · source: requirements:services

Email delivery service approved: SendGrid, a SaaS transactional email provider.

Email: SendGrid (saas, env var SENDGRID_API_KEY). Rationale: every core flow depends on delivered email -- RSVP confirmation with cancel link, password-reset link, and cancellation/removal notices. SendGrid handles deliverability and needs only an API key. Required API key: SENDGRID_API_KEY. Until configured, a placeholder such as <transactional-email-api-key> is used; no SMS or other channel is in scope.

### REQ-SCOPE · approved · source: requirements:scope

Defines what is and is not being built in this delivery (lightweight scope, requirements v1).

In scope: organiser sign-up/login (email+password); event creation (name, date, place, max guests); public per-event RSVP link (name+email, no account); capacity-limit enforcement on RSVP; duplicate-email rejection per event; per-event guest list with running count; edit/cancel own events; remove an individual guest; organiser access limited to own events; responsive web app, no native mobile app; free to use, no payments or paid tiers. Out of scope -- do not design or build: waitlist for full events (auto-promoting guests when a spot frees up).

### REQ-FR-SIGNIN · approved · source: requirements:functional:Sign-in & accounts

Covers organiser sign-up, login, password reset, and session expiry/sign-out.

Organiser sign-up: create account with email + password meeting minimum requirements; duplicate email or invalid details blocks creation with a clear message. Organiser login: sign in with email/password to reach events dashboard; wrong credentials do not sign in. Password reset by email: request sends a time-limited reset link; following a valid link allows setting a new password and logging in. Session expiry and sign-out: organiser can sign out to end session; session also expires after configured inactivity; either case requires re-login to reach organiser pages.

### REQ-FR-EVENTS · approved · source: requirements:functional:Managing events

Covers creating, editing, and cancelling events owned by an organiser.

Create an event: signed-in organiser creates event with name, date, place, and a positive-whole-number max guest count; event is owned by creator and gets its own public RSVP link; invalid/missing details show validation. Edit an event: organiser updates name/date/place/max guest count of an owned event, changes reflected on event and public page; a new maximum below current confirmed guest count is refused and existing RSVPs kept. Cancel an event: organiser cancels an owned event after confirming (irreversible); event marked cancelled, public page stops accepting RSVPs, every confirmed guest emailed a cancellation notice.

### REQ-FR-PUBLICRSVP · approved · source: requirements:functional:Public RSVP

Covers the public, no-login RSVP flow, capacity enforcement, duplicate rejection, and confirmation email.

RSVP via public link: guest submits name + email without an account; running count increases by one; blank name or invalid email shows validation; cancelled or missing event shows as unavailable. Enforce capacity limit: server stops accepting RSVPs once max guest count reached, guest told event is full, count unchanged. Reject duplicate RSVP: server rejects a second RSVP using an email already confirmed for the same event, tells guest email already RSVP'd; same email may RSVP to a different event. Send confirmation email: accepted RSVP triggers a confirmation email with event details and a self-service cancellation link.

### REQ-FR-CANCELRSVP · approved · source: requirements:functional:Cancelling an RSVP

Covers guest self-service RSVP cancellation via a tokenised email link.

Cancel RSVP from email link: guest cancels their own RSVP by opening the tokenised link in their confirmation email and confirming; this frees the spot and reduces the running count so it can be taken by a new RSVP.

### REQ-FR-GUESTLIST · approved · source: requirements:functional:Guest list & access

Covers organiser-facing guest list viewing, guest removal, CSV export, and ownership restriction.

View guest list and count: organiser sees each confirmed guest's name/email with running count against maximum, always current. Remove an individual guest: organiser removes a confirmed guest after confirming; count drops by one, spot freed, removed guest notified by email. Export guest list as CSV: organiser downloads an event's guest list as CSV (name, email) for that event only; with no confirmed guests the file still downloads with headers and no rows.

### REQ-FR-EMAILPLATFORM · approved · source: requirements:functional:Email & platform

Covers the transactional email provider requirement and the free, no-payments platform rule.

Transactional email provider setup: all outbound email (confirmations, reset links, notices) sent only via the configured transactional email provider's API key, no SMS or other channels; until the key is set a placeholder such as <transactional-email-api-key> is used. Free to use, no payments: sign-up, event creation, and RSVPing are free; no charge, payment step, billing detail, or paid tier is presented at any point.

### NFR-001 · approved · source: requirements:NFR-001

[security] Organiser passwords are stored only as hashes, never in plain text.

Applies both when an account is created and when a password is reset; passwords are never stored or handled in plain text.

### NFR-002 · approved · source: requirements:NFR-002

[security] Sessions end on sign-out and expire after inactivity.

An organiser's session ends immediately on sign-out and expires after a configured period of inactivity; in both cases, re-login is required to reach organiser pages.

### NFR-003 · approved · source: requirements:NFR-003

[security] Login failures show a single generic message, not which field was wrong.

A failed login shows 'invalid email or password' without revealing whether the email or password was wrong or whether the account exists.

### NFR-004 · approved · source: requirements:NFR-004

[security] Password reset links are safe, time-limited, and single-use.

A reset request returns the same confirmation regardless of whether the email is registered, so account existence is not disclosed. The reset link is time-limited and cannot be reused once a new password has been set.

### NFR-005 · approved · source: requirements:NFR-005

[security] RSVP cancellation links are unguessable, tokenised, and single-use.

A guest cancels their RSVP via an unguessable tokenised link that works without logging in. An invalid, already-used, or non-existent-RSVP link makes no change and shows that it is no longer valid.

### NFR-006 · approved · source: requirements:NFR-006

[security] Organisers can only reach their own events; other access is denied.

Each organiser sees only events they created. Any attempt to open, edit, cancel, export, or change guests of an event they do not own is denied and the underlying data is not shown.

### NFR-007 · approved · source: requirements:NFR-007

[privacy] Guest data is kept private to the event's organiser, following baseline GDPR-style handling.

A guest's name and email are visible only to the organiser of the event they RSVP'd to -- never shown to other organisers or third parties, and not sold. No specific region was named, so general-purpose GDPR-style handling applies pending any region-specific requirement.

### NFR-008 · approved · source: requirements:NFR-008

[availability] Email provider failures are logged but never block the underlying action.

If the transactional email provider is unavailable or its API key is missing/invalid, the failure is logged for the organiser's visibility, but the underlying action (e.g. an accepted RSVP) still succeeds.

### NFR-009 · approved · source: requirements:NFR-009

[scalability] Capacity and duplicate-email rules hold correctly under concurrent submissions.

Even when two guests submit at nearly the same time for the last spot, the event never exceeds its maximum guest count and the same email is never confirmed twice for one event; one submission is accepted and the other rejected as full or duplicate.

### NFR-010 · approved · source: requirements:NFR-010

[compatibility] Organiser and public pages are responsive across phone, tablet, and desktop.

Content and controls stay readable and usable without horizontal scrolling on small mobile and large desktop screens; there is no native mobile app.

### NFR-011 · approved · source: requirements:NFR-011

[security] (accepted risk) No multi-factor authentication or social login in this release.

Organiser access relies solely on email and password with email-based password reset. Social login and multi-factor authentication are deliberately left out of this MVP as an accepted risk.
<!-- sdlc:auto:end narrative -->

<!-- sdlc:auto:start summary -->
**Requirements version:** v1  
**Delivery scope:** lightweight  
**Approved:** 2026-12-11

**Capabilities in scope:** Organiser sign-up and login (email + password), Event creation with name, date, place and max guest count, Public per-event RSVP link (name + email, no account), Capacity limit enforcement on RSVP, Duplicate-email rejection for the same event, Per-event guest list with running attendee count, Edit and cancel an organiser's own events, Remove an individual guest from an event, Organiser access limited to their own events, Responsive web app, no native mobile app, Free to use, no payments or paid tiers

**Approved technology stack:**

| Layer | Choice | Rationale |
|---|---|---|
| backend | Flask | — |
| cloud | AWS | A free, small-scale RSVP app needs cheap, reliable hosting for the web app and PostgreSQL plus outbound email, and AWS covers all of it with usage that stays near-free at hundreds of organisers. It is the platform's hosting target, so your app deploys there without custom work. |
| database | PostgreSQL | Your data is a handful of clearly related tables — organisers, events, guests/RSVPs — and two rules depend on the database getting counting and uniqueness exactly right: never exceeding max guests, and never allowing the same email twice for one event. PostgreSQL enforces that with a unique constraint and reliable transactions so two guests hitting the last spot at once can't both get in. |
| frontend | Angular | — |
<!-- sdlc:auto:end summary -->

<!-- sdlc:auto:start epics -->
## EPIC-001: Organiser Account and Authentication

Organisers create and access their own account using email and password, with email-based password reset. Sign-in and session security are expressed as checkable outcomes: passwords are stored hashed, sessions expire, and signing out ends the session. Assumption: organiser auth is email + password with email-based password reset only; no social login and no multi-factor authentication are in scope for this MVP.

### US-001: Organiser sign-up with email and password

**Priority:** high

> As a prospective organiser, I want to sign up with my email address and a password, so that I can create and manage my own events.

| ID | Given | When | Then |
|---|---|---|---|
| AC-001 | I am on the sign-up page and no account exists for my email | I submit a valid email address and a password that meets the stated minimum requirements | my account is created, my password is stored only as a hash (never in plain text), and I am signed in or directed to sign in |
| AC-002 | I am on the sign-up page | I submit an email address that already has an account | the account is not duplicated and I see a message that the email is already registered |
| AC-003 | I am on the sign-up page | I submit an invalid email format or a password that does not meet the minimum requirements | the account is not created and I see a validation message explaining what to correct |

### US-002: Organiser login

**Priority:** high

> As a registered organiser, I want to log in with my email and password, so that I can reach my events dashboard.

| ID | Given | When | Then |
|---|---|---|---|
| AC-004 | I have a registered account | I submit my correct email and password | I am signed in and taken to my events dashboard |
| AC-005 | I have a registered account | I submit an incorrect email or password | I am not signed in and I see a generic 'invalid email or password' message that does not reveal which field was wrong |

### US-003: Password reset by email

**Priority:** high

> As a organiser who forgot my password, I want to reset my password through a link sent to my email, so that I can regain access to my account.

| ID | Given | When | Then |
|---|---|---|---|
| AC-006 | I am on the password reset request page | I submit the email of a registered account | a time-limited password reset link is sent to that email via the transactional email provider |
| AC-007 | I am on the password reset request page | I submit an email that is not registered | I see the same confirmation message as for a registered email so account existence is not disclosed, and no reset email is sent |
| AC-008 | I follow a valid, unexpired reset link | I set a new password that meets the minimum requirements | my password hash is updated, the reset link can no longer be reused, and I can log in with the new password |

### US-004: Session expiry and sign-out

**Priority:** high

> As a organiser, I want my session to end when I sign out and to expire after inactivity, so that my account cannot be accessed from an unattended or abandoned session.

| ID | Given | When | Then |
|---|---|---|---|
| AC-009 | I am signed in | I choose to sign out | my session is ended and I must log in again to reach my dashboard |
| AC-010 | I am signed in | my session reaches its configured expiry | the session is no longer valid and I am required to log in again to access organiser pages |

## EPIC-002: Event Creation and Management

Organisers create events with a name, date, place and maximum guest count, and can edit or cancel events they own. Cancelling an event notifies affected guests by email via the transactional email provider.

### US-005: Create an event

**Priority:** high

> As a signed-in organiser, I want to create an event with a name, date, place and maximum guest count, so that I can open it for RSVPs.

| ID | Given | When | Then |
|---|---|---|---|
| AC-011 | I am signed in and on the create-event form | I submit a name, date, place and a maximum guest count that is a positive whole number | the event is created, owned by me, and a public RSVP link is generated for it |
| AC-012 | I am on the create-event form | I leave a required field blank or enter a non-positive or non-numeric maximum guest count | the event is not created and I see a validation message identifying the field to correct |

### US-006: Edit an event

**Priority:** high

> As a organiser, I want to edit the details of an event I own, so that I can keep the information accurate when plans change.

| ID | Given | When | Then |
|---|---|---|---|
| AC-013 | I own an event | I update its name, date, place or maximum guest count with valid values and save | the changes are stored and shown on the event and its public RSVP page |
| AC-014 | my event already has more confirmed guests than a new lower maximum I enter | I try to save that lower maximum | existing RSVPs are not removed, and I see a message that the maximum cannot be set below the current confirmed guest count |

### US-007: Cancel an event

**Priority:** high

> As a organiser, I want to cancel an event I own, so that guests know it is no longer taking place.

| ID | Given | When | Then |
|---|---|---|---|
| AC-015 | I own an event with confirmed guests | I cancel the event and confirm the action | the event is marked cancelled, its public RSVP page no longer accepts new RSVPs, and every confirmed guest is sent a cancellation notice by email via the transactional email provider |
| AC-016 | I am about to cancel an event | I trigger the cancel action | I am asked to confirm because the action notifies guests and cannot be undone |

## EPIC-003: Public Guest RSVP

Each event has a public per-event link where guests, without any account, enter their name and email to RSVP. The server enforces capacity and rejects a duplicate RSVP using the same email for the same event, and sends each guest a confirmation email. Assumption: confirmation emails are sent via a transactional email service (e.g. SendGrid/Postmark) that requires an API key credential; no SMS or other channels. There is no waitlist for full events.

### US-008: RSVP to an event via public link

**Priority:** critical

> As a guest, I want to submit my name and email on an event's public page, so that I can reserve a spot without creating an account.

| ID | Given | When | Then |
|---|---|---|---|
| AC-017 | an event is open and below its maximum guest count | I open its public RSVP link and submit a valid name and email | my RSVP is recorded for that event and the event's running count increases by one |
| AC-018 | I am on an event's public RSVP page | I submit a blank name or an invalid email format | my RSVP is not recorded and I see a validation message identifying what to correct |
| AC-019 | an event has been cancelled or does not exist | I open its public RSVP link | I see that the event is unavailable and I cannot submit an RSVP |

### US-009: Capacity limit enforced on RSVP

**Priority:** critical

> As a event organiser, I want the server to stop accepting RSVPs once the maximum guest count is reached, so that the event never exceeds its capacity.

| ID | Given | When | Then |
|---|---|---|---|
| AC-020 | an event has reached its maximum guest count | a guest submits an RSVP on its public page | the server rejects the RSVP, the count does not increase, and the guest sees a message that the event is full |
| AC-021 | the event is one spot below its maximum and two guests submit at nearly the same time | both submissions are processed | only one RSVP is accepted, the other is rejected as full, and the count never exceeds the maximum |

### US-010: Reject duplicate RSVP for the same email

**Priority:** critical

> As a event organiser, I want the server to reject a second RSVP using an email already registered for the same event, so that a guest cannot take more than one spot.

| ID | Given | When | Then |
|---|---|---|---|
| AC-022 | an email already has a confirmed RSVP for an event | the same email is submitted again for that event | the duplicate RSVP is rejected, the count does not increase, and the guest sees a message that this email has already RSVP'd |
| AC-023 | an email has a confirmed RSVP for one event | that same email RSVPs to a different event | the RSVP is accepted because the duplicate rule applies per event |

### US-011: Confirmation email after RSVP

**Priority:** high

> As a guest, I want to receive a confirmation email after I RSVP, so that I have a record of my reservation and a way to cancel it.

| ID | Given | When | Then |
|---|---|---|---|
| AC-024 | my RSVP has just been accepted for an event | the RSVP is recorded | a confirmation email is sent to my address via the transactional email provider, including the event details and a self-service cancellation link |
| AC-025 | the transactional email provider is unavailable or returns an error | my RSVP is accepted but the confirmation email cannot be sent | my RSVP spot is still reserved and the delivery failure is logged for the organiser's visibility |

## EPIC-004: Guest RSVP Self-Service Cancellation

Guests cancel their own RSVP through a tokenised self-service link in their confirmation email, without logging in. Cancelling frees a spot and reduces the event's running count. Assumption: cancellation is via a tokenised link rather than guest login.

### US-012: Cancel own RSVP from confirmation email

**Priority:** high

> As a guest, I want to cancel my RSVP using the link in my confirmation email, so that I can release my spot if I can no longer attend.

| ID | Given | When | Then |
|---|---|---|---|
| AC-026 | I have a confirmed RSVP and a valid cancellation link from my confirmation email | I open the link and confirm the cancellation | my RSVP is cancelled, the event's running count decreases by one, and the freed spot becomes available for a new RSVP |
| AC-027 | I follow a cancellation link whose token is invalid, already used, or for an RSVP that no longer exists | the link is opened | no change is made and I see a message that the cancellation link is no longer valid |
| AC-028 | I have cancelled my RSVP for an event that is not full | I RSVP again to the same event with the same email | the new RSVP is accepted because the previous one was cancelled |

## EPIC-005: Guest List Visibility and Management

Organisers see each of their events' guest list and running attendee count, can remove an individual guest (which notifies that guest by email and frees a spot), and can export the guest list as a simple CSV download. Organiser access is limited to their own events. Assumption: a simple CSV guest-list export is included though not explicitly requested.

### US-013: View guest list and running count

**Priority:** high

> As a organiser, I want to see the guest list and running attendee count for each of my events, so that I know who is attending and how many spots remain.

| ID | Given | When | Then |
|---|---|---|---|
| AC-029 | I own an event with recorded RSVPs | I open that event | I see each confirmed guest's name and email and a running count of confirmed guests against the maximum |
| AC-030 | a guest RSVPs or cancels on my event | I view the event's guest list | the list and running count reflect the current confirmed guests |

### US-014: Remove an individual guest

**Priority:** medium

> As a organiser, I want to remove an individual guest from my event, so that I can correct the list or withdraw a spot.

| ID | Given | When | Then |
|---|---|---|---|
| AC-031 | I own an event with a confirmed guest | I remove that guest and confirm | the guest is removed from the list, the running count decreases by one, the spot is freed, and the removed guest is notified by email via the transactional email provider |
| AC-032 | I have removed a guest from an event that is not full | the same email RSVPs again to that event | the new RSVP is accepted because the earlier RSVP was removed |

### US-015: Export guest list as CSV

**Priority:** low

> As a organiser, I want to export an event's guest list as a CSV file, so that I can use the attendee details outside the app.

| ID | Given | When | Then |
|---|---|---|---|
| AC-033 | I own an event with confirmed guests | I choose to export the guest list | a CSV file downloads containing each confirmed guest's name and email for that event only |
| AC-034 | I own an event with no confirmed guests | I choose to export the guest list | a CSV file downloads with the column headers and no guest rows |

### US-016: Organiser access limited to own events

**Priority:** high

> As a organiser, I want access restricted to only the events I own, so that no other organiser can see or change my events or my guests' data.

| ID | Given | When | Then |
|---|---|---|---|
| AC-035 | I am signed in | I view my dashboard | I see only events I created and none belonging to other organisers |
| AC-036 | I am signed in | I attempt to open, edit, cancel, export or modify guests of an event I do not own | the action is denied and the data is not shown |

## EPIC-006: Platform, Privacy and Email Delivery

The product is delivered as a responsive web application (organiser dashboard and public RSVP pages) with no native mobile app, is free to use, and relies on a configured transactional email provider for all outbound email. Guest personal data is kept private to the event's organiser with baseline GDPR-style handling. Assumptions surfaced: free with no payments or paid tiers; responsive web only; transactional email provider requiring an API key; no regional regulation named, so general-purpose GDPR-style handling is assumed; no waitlist for full events.

### US-017: Responsive web access across devices

**Priority:** medium

> As a organiser or guest, I want the pages to adapt to my device's screen size, so that I can use the app on phone, tablet or desktop without a native app.

| ID | Given | When | Then |
|---|---|---|---|
| AC-037 | I open an organiser dashboard page or a public RSVP page | I view it on a small mobile screen or a large desktop screen | the layout adapts so content and controls remain readable and usable without horizontal scrolling |

### US-018: Free to use with no payments

**Priority:** medium

> As a organiser or guest, I want to use all features at no cost, so that I am never asked to pay or enter billing details.

| ID | Given | When | Then |
|---|---|---|---|
| AC-038 | I sign up, create events, or RSVP | I complete any of these actions | no charge, payment step, billing detail or paid tier is presented at any point |

### US-019: Transactional email provider configuration

**Priority:** high

> As a system administrator, I want all outbound email sent through a configured transactional email provider, so that confirmation and notification emails are delivered reliably.

| ID | Given | When | Then |
|---|---|---|---|
| AC-039 | the transactional email provider's API key is configured with a placeholder value such as <transactional-email-api-key> until set | the app needs to send a confirmation, cancellation or notification email | the email is sent through that provider and only email is used (no SMS or other channels) |
| AC-040 | the provider API key is missing or invalid | an outbound email is attempted | the failure is logged and does not block the underlying action such as an accepted RSVP |

### US-020: Guest data privacy

**Priority:** medium

> As a guest, I want my name and email kept private to the organiser of the event I RSVP'd to, so that my details are not exposed to other organisers or sold or shared.

| ID | Given | When | Then |
|---|---|---|---|
| AC-041 | I have RSVP'd to an event | my name and email are stored | they are visible only to that event's organiser and are not shared with other organisers or third parties, and are not sold, in line with baseline GDPR-style handling |
| AC-042 | no specific regional regulation was named | guest data is handled | general-purpose GDPR-style handling applies, which is recorded as an assumption pending any region-specific requirement |
<!-- sdlc:auto:end epics -->
