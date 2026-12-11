<!-- sdlc:auto:start adr -->
# ADR-0004: Use AWS for Cloud

Status: Accepted  
Date: 2026-12-11

## Context and Problem Statement

Which Cloud technology does the project use? Decided in architecture v1.

## Considered Options

- AWS
- Render
- Fly.io

## Decision Outcome

Chosen option: AWS, because Approved stack and the platform's deploy target. S3/CloudFront host the SPA, App Runner the API, RDS the database, all near-free at hundreds of organisers, with KMS encryption at rest and TLS in transit for guest PII.

## Consequences

AWS has more moving parts than a single PaaS, but it is the approved hosting target and keeps cost low at this scale.
<!-- sdlc:auto:end adr -->