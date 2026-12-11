# Sprint Plan

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start sprints -->
## Sprint 1: Sprint 1

Organiser auth foundation (sign-up, login, session expiry/sign-out), event creation, and SendGrid provider configuration.

Capacity: 20 points · Committed: 20

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-001 | Story | Organiser sign-up with email and password | 5 | backend-agent | — |
| US-002 | Story | Organiser login | 3 | backend-agent | US-001 |
| US-004 | Story | Session expiry and sign-out | 3 | backend-agent | US-002 |
| US-005 | Story | Create an event | 5 | backend-agent | US-002 |
| US-018 | Story | Free to use with no payments | 1 | frontend-agent | — |
| US-019 | Story | Transactional email provider configuration | 3 | devops-agent | — |

## Sprint 2: Sprint 2

Password reset, event edit/cancel, and the public guest RSVP submission flow.

Capacity: 20 points · Committed: 18

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-003 | Story | Password reset by email | 5 | backend-agent | US-001, US-019 |
| US-006 | Story | Edit an event | 3 | backend-agent | US-005 |
| US-007 | Story | Cancel an event | 5 | backend-agent | US-005, US-019 |
| US-008 | Story | RSVP to an event via public link | 5 | backend-agent | US-005 |

## Sprint 3: Sprint 3

Capacity enforcement, duplicate-email rejection, RSVP confirmation email, guest self-cancellation, and organiser-scoped access control.

Capacity: 20 points · Committed: 19

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-009 | Story | Capacity limit enforced on RSVP | 5 | backend-agent | US-008 |
| US-010 | Story | Reject duplicate RSVP for the same email | 3 | backend-agent | US-008 |
| US-011 | Story | Confirmation email after RSVP | 3 | integration-agent | US-008, US-019 |
| US-012 | Story | Cancel own RSVP from confirmation email | 5 | backend-agent | US-008, US-011 |
| US-016 | Story | Organiser access limited to own events | 3 | security-agent | US-005, US-002 |

## Sprint 4: Sprint 4

Guest list visibility, guest removal, CSV export, responsive layout, and guest data privacy.

Capacity: 20 points · Committed: 13

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-013 | Story | View guest list and running count | 3 | frontend-agent | US-005, US-008 |
| US-014 | Story | Remove an individual guest | 3 | backend-agent | US-013, US-019 |
| US-015 | Story | Export guest list as CSV | 2 | backend-agent | US-013 |
| US-017 | Story | Responsive web access across devices | 3 | frontend-agent | US-005, US-008 |
| US-020 | Story | Guest data privacy | 2 | security-agent | US-016 |

## Unscheduled

_Nothing unscheduled._
<!-- sdlc:auto:end sprints -->
