# macrotracker

Food logging with macro reporting.

A full-stack TypeScript app for logging foods and tracking daily macros (calories,
protein, carbs, fat) against goals.

## Stack

- **client/** — Vite + React + TypeScript SPA (port `5173`)
- **server/** — Express + TypeScript REST API with SQLite (`better-sqlite3`, port `3001`)
- npm **workspaces** tie the two packages together.

## Getting started

```bash
npm install        # install all workspace dependencies
npm run dev        # start API (:3001) + client (:5173) together
```

Then open http://localhost:5173. The Vite dev server proxies `/api/*` to the API.

## Scripts (run from the repo root)

| Command         | Description                                            |
| --------------- | ------------------------------------------------------ |
| `npm run dev`   | Run server and client dev servers concurrently         |
| `npm run lint`  | Lint both workspaces with ESLint                       |
| `npm test`      | Run the server test suite (Vitest + Supertest)         |
| `npm run build` | Type-check and build server (`tsc`) and client (`vite`) |

## API

- `GET /api/health` — health check
- `GET /api/foods?q=` — search the seeded food database
- `GET /api/log?date=YYYY-MM-DD` — log entries for a day (defaults to today)
- `POST /api/log` — add an entry (`{ foodId, servings, date }` or custom macros)
- `DELETE /api/log/:id` — remove an entry
- `GET /api/summary?date=YYYY-MM-DD` — daily totals, goals, and remaining macros

Data is stored in SQLite at `server/data/macrotracker.db` (created on first run).
