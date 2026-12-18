<div align="center">

# PathSense

**AI spatial-intelligence platform for accessibility-focused routing and community reporting.**

![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-61dafb?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript)
![FastAPI](https://img.shields.io/badge/FastAPI-Python%203.12-009688?logo=fastapi)
![Mapbox](https://img.shields.io/badge/Mapbox-GL-000000?logo=mapbox)

</div>

## Overview

PathSense brings route planning, live-camera analysis, an AI workspace,
reports, and community reporting into one web application. A Next.js frontend
talks to a separate FastAPI backend over HTTP.

## Features

- **Dashboard** — real totals, hazard distribution, recent activity and backend
  health computed from stored data (honest empty state on a fresh workspace).
- **Live Camera** — real `getUserMedia` preview; capture a frame and send it to
  the analysis API. No fake detections.
- **AI Workspace / Ask PathSense** — photo upload + focus prompt → vision
  analysis. Without a provider key the API returns an honest
  "not configured" error instead of invented results.
- **Route Planner** — real walking routes via public OSRM (FOSSGIS foot
  profile), alternatives, turn steps, and hazards from community reports near
  the route. Accessibility score = 100 − Σ hazard penalties (low 4 / medium 10
  / high 20). Mapbox map when a token is set; labelled list-only fallback
  without one. Coordinates input (no address geocoding yet).
- **Reports** — create hazard reports (with geolocation fill), filter by
  status, upvote, change status, export JSON. Persisted in the backend store.
- **Community** — real aggregates, searchable report feed, top contributors.
- **Settings** — mobility profile and preferences saved via the API
  (labelled device-only localStorage fallback if the backend is down).
- **Backend API** — FastAPI with a persistent JSON store
  (`backend/data/store.json`, `PATHSENSE_DATA_DIR` override): reports CRUD,
  settings, history recorded from real actions, computed dashboard/community,
  OSRM routing with labelled straight-line fallback, honest analyze.
  OpenAPI docs at `/api/docs`. Smoke tests: `backend/tests/` (10 tests).

## Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15, React 19, TypeScript, Tailwind CSS 4 |
| UI / state | Radix UI, Lucide, Zustand, TanStack Query, React Hook Form, Zod |
| Maps | Mapbox GL |
| Backend | Python 3.12, FastAPI, Uvicorn, Pydantic, JSON file store, OSRM routing |
| Packaging | Docker (backend) |

## Run locally

### Frontend

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

Environment variables (see `.env.example`):

```bash
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN=<your Mapbox public token>
```

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

API docs: `http://localhost:8000/api/docs`

Or with Docker:

```bash
cd backend
docker build -t pathsense-backend .
docker run --rm -p 8000:8000 pathsense-backend
```

## Checks

```bash
npm run typecheck
npm run lint
npm run build
```

## Hosting (free tier)

- **Frontend:** deploy the repository root on Vercel Hobby. Set
  `NEXT_PUBLIC_APP_URL` to the deployed URL, `NEXT_PUBLIC_API_URL` to the
  deployed backend URL, and `NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN` to a Mapbox
  public token restricted to the deployed domain.
- **Backend:** deploy `backend/` as a separate service (its Dockerfile is
  included), then point `NEXT_PUBLIC_API_URL` at it and allow the frontend
  origin in backend CORS settings.
- No live deployment URL is claimed yet; add it here once verified.

## Honest limitations

- This is a work-in-progress product, not a production navigation or safety
  service. Do not rely on it for real-world accessibility or routing decisions.
- Map features need a valid Mapbox token; without one, map surfaces will not
  render fully.
- Frontend and backend deploy separately; the frontend alone does not provide
  live API data.
- No automated test suite is wired into `package.json` yet — typecheck, lint,
  and production build are the current checks.
- Sample/demo data shown in the UI is illustrative, not measured field data.
