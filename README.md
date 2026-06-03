# Choice Shipping

A full-stack shipping operations system with a Go API and a React (Vite) web app for managing manifests, delivery notes, parties, staff, and roles, plus an AI extraction pipeline that turns uploaded manifests into structured, reviewable data with PDF exports and SMS notifications.

## Features

- Authentication with access/refresh tokens, password reset via SMS, and change-password flow
- Role and permission-based access control across all domains
- CRUD for parties, destination ports, goods descriptions, manifests, manifest items, delivery notes, staff, roles, and permissions
- AI-assisted manifest parsing with server-sent events (SSE) streaming progress
- AI pipeline optimized with goroutines to cut processing from ~5–10 minutes to ~2–3 minutes
- Single source of truth: the uploaded manifest drives all downstream data and reports
- PDF report/export generation for operational documents
- SMS notifications for manifest items
- Pagination, sorting, search, and filterable list endpoints
- Rate limiting on sensitive endpoints
- Database migrations embedded and applied on startup

## Tech Stack

**Backend**
- Go 1.26
- chi router + CORS middleware
- PostgreSQL (pgx driver)
- Goose migrations
- Maroto PDF generation
- NVIDIA API client integration for AI extraction (migrated from Groq due to rate limits)
- SMS gateway integration (configured via `TEXT_*` environment variables)

**Frontend**
- React 19 + TypeScript
- Vite
- Mantine UI + Mantine Charts
- TanStack Router + TanStack Query + TanStack Table
- Axios
- Day.js
- Phosphor Icons

**Infrastructure**
- Docker + Docker Compose (API + PostgreSQL + seed job)

## AI Pipeline

- Upload manifest → store file as the single source of truth
- Parallel extraction with goroutines → faster structured parsing
- SSE progress updates → live UI feedback
- Persisted entities → manifests and manifest items become reviewable records
- Export flow → PDF outputs derived from the same source data

```mermaid
flowchart LR
  A[Upload Manifest] --> B[Store as Source of Truth]
  B --> C[AI Extractor]
  C --> D[Go Routine Fan-out]
  D --> E[SSE Progress Updates]
  D --> F[Persist Manifests + Items]
  F --> G[Review + Edit]
  G --> H[PDF Export]
  G --> I[SMS Notifications]
```

## Performance

- AI manifest parsing reduced from ~5–10 minutes to ~2–3 minutes after introducing goroutine fan-out and streamed processing.

## Why NVIDIA

Groq rate limits made larger or concurrent extractions unreliable during peak usage, so the pipeline moved to NVIDIA for higher throughput and more consistent availability. This keeps SSE progress responsive and avoids repeated retries or stalled jobs when multiple manifests are processed back-to-back.

## Project Structure

```
backend/              Go API, migrations, PDFs, AI parsing
frontend/             React app (Vite + TanStack + Mantine)
```

## Environment Variables

Backend configuration is loaded from `.env` and `.env.<APP_ENV>` if present. Common variables used by the API:

- `APP_ENV` (defaults to `development`)
- `PORT` (defaults to `8080`)
- `POSTGRES_HOST`, `POSTGRES_PORT`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_NAME`, `POSTGRES_SSL_MODE`
- `NVIDIA_API_KEY` (required for AI manifest extraction)
- `TEXT_API_KEY`, `TEXT_PARTNER_ID`, `TEXT_SHORTCODE`, `TEXT_URL` (required for SMS sending)

## Running Locally

### Backend (Docker Compose)

```powershell
Push-Location "backend"
docker compose up --build
Pop-Location
```

### Backend (Go)

```powershell
Push-Location "backend"
go run .
Pop-Location
```

### Frontend

```powershell
Push-Location "frontend"
pnpm install
pnpm dev
Pop-Location
```

If you prefer npm, replace `pnpm` with `npm`.

## API Highlights

- `GET /health` health check with DB status
- `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `POST /auth/reset-password/*`
- `POST /manifests/stream` AI parsing with SSE progress
- `POST /*/export` PDF exports for supported domains

## Notes

- The database is migrated automatically on API startup.
- The Docker setup includes an optional `seed` container for data seeding.
