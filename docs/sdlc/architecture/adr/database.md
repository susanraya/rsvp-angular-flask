<!-- sdlc:auto:start adr -->
# ADR-0003: Use PostgreSQL 16 for Database

Status: Accepted  
Date: 2026-12-11

## Context and Problem Statement

Which Database technology does the project use? Decided in architecture v1.

## Considered Options

- PostgreSQL 16
- MySQL
- SQLite

## Decision Outcome

Chosen option: PostgreSQL 16, because Approved stack. PostgreSQL 16 enforces the two hard rules — never exceed max guests and never the same email twice per event — via SELECT FOR UPDATE and a partial unique index, correct under concurrency.

## Consequences

A full RDBMS is more than a tiny app strictly needs, but the transactional guarantees are exactly what the capacity and uniqueness rules require.
<!-- sdlc:auto:end adr -->