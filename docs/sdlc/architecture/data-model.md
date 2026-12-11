# Data Model

<!-- sdlc:auto:start entities -->
### organisers

| Field | Type | PK | FK | Nullable |
|---|---|---|---|---|
| id | uuid | True | — | False |
| email | citext | False | — | False |
| password_hash | text | False | — | False |
| created_at | timestamptz | False | — | False |

### events

| Field | Type | PK | FK | Nullable |
|---|---|---|---|---|
| id | uuid | True | — | False |
| organiser_id | uuid | False | organisers.id | False |
| name | varchar(200) | False | — | False |
| event_date | date | False | — | False |
| place | varchar(300) | False | — | False |
| max_guests | integer | False | — | False |
| status | varchar(20) | False | — | False |
| public_token | varchar(64) | False | — | False |
| created_at | timestamptz | False | — | False |

### rsvps

| Field | Type | PK | FK | Nullable |
|---|---|---|---|---|
| id | uuid | True | — | False |
| event_id | uuid | False | events.id | False |
| guest_name | varchar(200) | False | — | False |
| guest_email | citext | False | — | False |
| status | varchar(20) | False | — | False |
| cancel_token | varchar(64) | False | — | False |
| created_at | timestamptz | False | — | False |
| cancelled_at | timestamptz | False | — | True |

### sessions

| Field | Type | PK | FK | Nullable |
|---|---|---|---|---|
| id | uuid | True | — | False |
| organiser_id | uuid | False | organisers.id | False |
| token_hash | text | False | — | False |
| expires_at | timestamptz | False | — | False |
| created_at | timestamptz | False | — | False |

### password_reset_tokens

| Field | Type | PK | FK | Nullable |
|---|---|---|---|---|
| id | uuid | True | — | False |
| organiser_id | uuid | False | organisers.id | False |
| token_hash | text | False | — | False |
| expires_at | timestamptz | False | — | False |
| used_at | timestamptz | False | — | True |
| created_at | timestamptz | False | — | False |

### email_log

| Field | Type | PK | FK | Nullable |
|---|---|---|---|---|
| id | uuid | True | — | False |
| event_id | uuid | False | events.id | True |
| recipient | citext | False | — | False |
| email_type | varchar(40) | False | — | False |
| status | varchar(20) | False | — | False |
| error_detail | text | False | — | True |
| created_at | timestamptz | False | — | False |
<!-- sdlc:auto:end entities -->

<!-- sdlc:auto:start relationships -->
| Source | Target | Type |
|---|---|---|
| organisers | events | one-to-many |
| events | rsvps | one-to-many |
| organisers | sessions | one-to-many |
| organisers | password_reset_tokens | one-to-many |
| events | email_log | one-to-many |
<!-- sdlc:auto:end relationships -->

<!-- sdlc:auto:start er-diagram -->
```mermaid
erDiagram
  organisers {
    uuid id PK
    citext email
    text password_hash
    timestamptz created_at
  }
  events {
    uuid id PK
    uuid organiser_id FK
    varchar_200_ name
    date event_date
    varchar_300_ place
    integer max_guests
    varchar_20_ status
    varchar_64_ public_token
    timestamptz created_at
  }
  rsvps {
    uuid id PK
    uuid event_id FK
    varchar_200_ guest_name
    citext guest_email
    varchar_20_ status
    varchar_64_ cancel_token
    timestamptz created_at
    timestamptz cancelled_at
  }
  sessions {
    uuid id PK
    uuid organiser_id FK
    text token_hash
    timestamptz expires_at
    timestamptz created_at
  }
  password_reset_tokens {
    uuid id PK
    uuid organiser_id FK
    text token_hash
    timestamptz expires_at
    timestamptz used_at
    timestamptz created_at
  }
  email_log {
    uuid id PK
    uuid event_id FK
    citext recipient
    varchar_40_ email_type
    varchar_20_ status
    text error_detail
    timestamptz created_at
  }
  organisers ||--o{ events : "one-to-many"
  events ||--o{ rsvps : "one-to-many"
  organisers ||--o{ sessions : "one-to-many"
  organisers ||--o{ password_reset_tokens : "one-to-many"
  events ||--o{ email_log : "one-to-many"
```
<!-- sdlc:auto:end er-diagram -->
