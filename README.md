<div align="center">

# PathSense

**AI spatial-intelligence platform for accessibility-focused routing and community reporting.**

![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-61dafb?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript)
![FastAPI](https://img.shields.io/badge/FastAPI-Python%203.12-009688?logo=fastapi)
![Mapbox](https://img.shields.io/badge/Mapbox-GL-000000?logo=mapbox)

</div>

**Live demo:** https://path-sense-inky.vercel.app

## Overview

PathSense brings route planning, live-camera analysis, an AI workspace,
reports, and community reporting into one web application. A Next.js frontend
talks to a separate FastAPI backend over HTTP.

## Features

- **Dashboard** — platform overview and entry point.
- **Live Camera** — camera-based spatial analysis workspace.
- **AI Workspace / Ask PathSense** — AI-assisted analysis surfaces.
- **Route Planner** — map-based route planning with Mapbox GL markers.
- **Reports** — generated analysis and compliance-style reports.
- **Community** — community reporting and review.
- **Settings** — application and API configuration.
- **Backend API** — FastAPI routers for health, dashboard, analysis, routes,
  reports, community, settings, and history, with OpenAPI docs at `/api/docs`.

## Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15, React 19, TypeScript, Tailwind CSS 4 |
| UI / state | Radix UI, Lucide, Zustand, TanStack Query, React Hook Form, Zod |
| Maps | Mapbox GL |
| Backend | Python 3.12, FastAPI, Uvicorn, Pydantic, SQLAlchemy, Alembic |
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
- Live: https://path-sense-inky.vercel.app (frontend, Vercel) + https://pathsense-backend.onrender.com (backend, Render free — first request may take ~50s to wake).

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
