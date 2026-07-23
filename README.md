# Team Task Board

Kanban-style task board: Next.js frontend, Express + Prisma backend, PostgreSQL.

## Requirements

- Node.js 20+
- PostgreSQL (local or Neon)

## Setup

### Backend

```bash
cd backend
cp .env.example .env
npm install
npx prisma migrate deploy
npm run db:seed
npm run dev
```

API: `http://localhost:4000` — health check: `GET /health`

### Frontend

```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev
```

App: `http://localhost:3000`

Demo login (after seed, dev only if `NEXT_PUBLIC_SHOW_DEMO=true`):

- `demo@team.local` / `demo1234_qw`

## Scripts

| Location   | Command              | Description        |
|-----------|----------------------|--------------------|
| backend   | `npm run dev`        | API with watch     |
| backend   | `npm run build`      | Compile + Prisma   |
| backend   | `npm run db:seed`    | Demo users/boards  |
| frontend  | `npm run dev`        | Next.js dev        |
| frontend  | `npm run build`      | Production build   |
| frontend  | `npm run test:e2e`   | Playwright smoke   |

## Deploy notes

- Set `DATABASE_URL`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `FRONTEND_URL` on the API host.
- Run `npx prisma migrate deploy` before starting the API.
- Frontend: `NEXT_PUBLIC_API_URL` = public API URL. Do **not** set `NEXT_PUBLIC_SHOW_DEMO` in production.
- CORS allows `FRONTEND_URL` in production; localhost origins work in development.

## Board URLs

Boards use a readable **slug** in the URL (e.g. `/boards/product-launch`). The API accepts slug or internal id.
