<!-- sdlc:auto:start adr -->
# ADR-0001: Use Angular for Frontend

Status: Accepted  
Date: 2026-12-11

## Context and Problem Statement

Which Frontend technology does the project use? Decided in architecture v1.

## Considered Options

- Angular
- React
- Vue

## Decision Outcome

Chosen option: Angular, because Approved stack. Angular 22 delivers the responsive organiser dashboard and public RSVP pages as a single SPA with built-in HttpClient for Bearer-token calls and reactive forms for validation.

## Consequences

Angular's structure is heavier than needed for a small app, but it is the approved framework and its forms/router cover every screen without extra UI libraries.
<!-- sdlc:auto:end adr -->