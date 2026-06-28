# macrotracker

Food logging with macro reporting. A full-stack TypeScript app:

- `client/` — Vite + React + TypeScript single-page app (dev server on port `5173`).
- `server/` — Express + TypeScript REST API backed by SQLite via `better-sqlite3` (port `3001`).

The two packages are wired together with npm workspaces (root `package.json`).

## Common commands (run from repo root)

- Install: `npm install`
- Run both dev servers: `npm run dev` (server + client via `concurrently`)
- Lint: `npm run lint` (runs ESLint in both workspaces)
- Test: `npm test` (server `vitest` suite)
- Build: `npm run build` (server `tsc`, then client `tsc -b && vite build`)

## Cursor Cloud specific instructions

- The dev environment is full-stack: start it with `npm run dev` from the repo root, which runs the API (`http://localhost:3001`) and the client (`http://localhost:5173`) together. Open the app at port `5173` — the Vite dev server proxies `/api/*` to the backend, so do not hit the React app expecting it to serve the API itself.
- SQLite data persists to `server/data/macrotracker.db` (gitignored, created on first run). To start from a clean slate, stop the server and delete `server/data/`. Tests run against an isolated in-memory DB via the `MACROTRACKER_DB=:memory:` env var (set automatically in `server/src/app.test.ts`).
- `better-sqlite3` is a native module installed from prebuilt binaries during `npm install`; no extra build tooling is needed on Node 20/22. If it ever fails to load after a Node version change, run `npm rebuild better-sqlite3 -w server`.
- Daily macro goals are currently constants in `server/src/app.ts` (`DAILY_GOALS`); there is no settings UI yet.
