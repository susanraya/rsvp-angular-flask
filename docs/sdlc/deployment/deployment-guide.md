# Deployment Guide

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start how-it-deploys -->
Pushes to `main` run `.github/workflows/deploy.yml`, which builds the API image (if there is a backend) and deploys the SPA to AWS Amplify. Commits touching only `docs/sdlc/**` don't deploy. Deployments can also be started from the platform's Deployment tab.
<!-- sdlc:auto:end how-it-deploys -->

<!-- sdlc:auto:start environments -->
| Name | Service | Runtime | Scaling | Environment |
|---|---|---|---|---|
| Angular SPA host | S3 static website served over CloudFront | Static Angular 22 build | CDN edge, effectively unlimited | dev |
| Flask API | AWS App Runner (or single EC2/ECS task) | Python 3.12 with gunicorn + Flask 3.0 | 1 small instance, scale to a few on load | dev |
| PostgreSQL | Amazon RDS for PostgreSQL 16 | PostgreSQL 16 | Single db.t-class instance, storage autoscaling | dev |
| SendGrid | SendGrid transactional email API | SaaS | Provider-managed | dev |
<!-- sdlc:auto:end environments -->

<!-- sdlc:auto:start live -->
**Frontend URL:** https://pe860b1ea7be7.dshared.amplifyapp.local

**Backend URL:** https://e860b1ea7be7.local.awsapprunner.local

**Database:** PostgreSQL · aisdlc_e860b1ea7be7

**Version:** 844aa34ef01e

**Commit:** `844aa34`

**Finished:** 2026-12-11
<!-- sdlc:auto:end live -->

<!-- sdlc:auto:start topology -->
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
<!-- sdlc:auto:end topology -->
