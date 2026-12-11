# Developer Guide

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start status -->
_Up to date._
<!-- sdlc:auto:end status -->

<!-- sdlc:auto:start source -->
Generated from commit `c62338a` · model `claude-sonnet-5`
<!-- sdlc:auto:end source -->

<!-- sdlc:auto:start overview -->
This repository holds two separately generated apps for a small event-RSVP product: an Angular 22 (Analog/Vite) frontend with every screen already approved and running on seeded sample data, and a Flask 3.0 backend that currently exposes only a health check because no backend architecture had been approved yet. The intended stack is Angular + Flask + PostgreSQL on AWS, but locally the backend defaults to SQLite and the frontend talks to a stub API, so the two sides are not yet wired together.
<!-- sdlc:auto:end overview -->

<!-- sdlc:auto:start prerequisites -->
- Node.js (for npm, Vite, Angular 22, Playwright)
- Python 3.12
- pip
- Docker and Docker Compose (optional, for the PostgreSQL 16 service in docker-compose.yml)
<!-- sdlc:auto:end prerequisites -->

<!-- sdlc:auto:start setup -->
1. Clone the repository
2. Copy .env.example to .env and fill in any values it defines
3. cd backend && pip install -r requirements.txt
4. (optional) docker-compose up db -d  # starts PostgreSQL 16 if you want it instead of the default SQLite
5. cd frontend && npm install
6. (optional) npm run test:e2e:install  # fetches the Chromium browser for Playwright
<!-- sdlc:auto:end setup -->

<!-- sdlc:auto:start run -->
| Name | Command | Description |
|---|---|---|
| backend dev server | `cd backend && flask --app app run --debug` | Runs the Flask app factory (app/__init__.py) with auto-reload; serves GET /health and creates SQLite tables on startup |
| frontend dev server | `cd frontend && npm run dev` | Starts the Vite dev server for the Angular/Analog app on sample data |
| frontend build | `cd frontend && npm run build` | Ahead-of-time compiles Angular components (Analog Vite plugin) and bundles the app |
| frontend preview | `cd frontend && npm run preview` | Serves the production build locally |
| db only (docker) | `docker-compose up db` | Starts the PostgreSQL 16 container defined in docker-compose.yml |
| generate API client | `cd frontend && npm run gen:api` | Exports the backend's OpenAPI spec and regenerates frontend/src/api/schema.ts via openapi-typescript |
<!-- sdlc:auto:end run -->

<!-- sdlc:auto:start structure -->
| Path | Purpose |
|---|---|
| `.devcontainer` | Dev container configuration for a consistent local environment |
| `.quorq` | Quorq platform metadata (handoff.json) for this generated project |
| `backend` | Flask API service: app factory, models, routes, tests |
| `backend/app` | Application package: factory (__init__.py), database engine/session, SQLAlchemy models, route blueprints, stubs |
| `backend/tests` | Pytest suite, split into unit/ and integration/ (currently a health-check integration test) |
| `backend/scripts` | Utility scripts, e.g. export_openapi.py for generating the OpenAPI spec |
| `frontend` | Angular 22 (Analog/Vite) SPA: approved screens running on seeded sample data |
| `frontend/src` | App source: screens, shared lib (ui, icons, navigate, screen-base), generated API client, entry point |
| `frontend/e2e` | Playwright end-to-end specs and support helpers |
<!-- sdlc:auto:end structure -->

<!-- sdlc:auto:start conventions -->
- Backend: one Flask blueprint per architecture component that owns endpoints, under backend/app/routes/
- Backend: generated endpoints start as stubs (app/stubs.py) returning placeholders until implemented
- Backend: SQLAlchemy models declared in app/models.py on a shared DeclarativeBase (app/database.py); schema created via Base.metadata.create_all on startup (no migrations yet)
- Backend: configuration via environment variables (DATABASE_URL, ALLOWED_ORIGINS) with safe local defaults
- Backend: linted/formatted with ruff (ruff.toml)
- Frontend: one component per approved screen under src/screens/ (per frontend/README)
- Frontend: component tests live beside components as x.component.spec.ts, run with Vitest/TestBed
- Frontend: all API calls go through the generated client in src/api/client.ts (schema from src/api/schema.ts), never raw fetch
- Frontend: shared UI primitives/icons/navigation in src/lib/ (ui.ts, icons.ts, navigate.ts, screen-base.ts)
- Frontend: zoneless Angular change detection, bootstrapped in main.ts
- Frontend: styled with Tailwind CSS v4 and brand CSS variables in src/index.css
- Both: JUnit test reports written to fixed reports/junit/ paths for platform ingestion (see TESTING.md)
<!-- sdlc:auto:end conventions -->

<!-- sdlc:auto:start testing -->
| Name | Command | Description |
|---|---|---|
| backend tests | `cd backend && pytest` | Runs pytest (unit + integration), writing JUnit XML to reports/junit/pytest.xml |
| backend lint | `cd backend && ruff check .` | Lints the Python codebase |
| backend format check | `cd backend && ruff format .` | Formats the Python codebase |
| frontend unit tests | `cd frontend && npm test` | Runs Vitest component tests with coverage, writing JUnit XML to reports/junit/vitest.xml |
| frontend lint | `cd frontend && npm run lint` | Runs ESLint over the app; this gates development |
| frontend typecheck | `cd frontend && npm run typecheck` | Runs the Angular compiler (ngc) over the app including templates |
| frontend e2e | `cd frontend && npm run test:e2e` | Runs Playwright acceptance tests from e2e/, booting backend and frontend locally unless E2E_BASE_URL is set |
<!-- sdlc:auto:end testing -->

<!-- sdlc:auto:start troubleshooting -->
| Problem | Solution |
|---|---|
| Frontend dev server calls fail with CORS errors | Ensure the backend is running and ALLOWED_ORIGINS (or the default dev origins http://localhost:5173 / http://127.0.0.1:5173) includes the frontend's origin |
| Backend fails to start or has no data after restart | By default DATABASE_URL is unset and falls back to sqlite:///./app.db; set DATABASE_URL to point at a real PostgreSQL instance (e.g. the one from docker-compose.yml) if you need persistence beyond SQLite |
| Playwright e2e run can't find the backend virtualenv | The webServer config runs backend via .venv/bin/python; create a virtualenv at backend/.venv and install requirements.txt into it before running npm run test:e2e |
| npm run gen:api fails | It shells into backend and runs scripts/export_openapi.py with the PYTHON env var (default .venv/bin/python); ensure that interpreter exists and has requirements installed, then re-run from frontend/ |
| Port 5432 already in use when running docker-compose up db | Stop any local PostgreSQL instance or change the port mapping in docker-compose.yml |
<!-- sdlc:auto:end troubleshooting -->
