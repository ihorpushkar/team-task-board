# Team Task Board

Full-stack Kanban app for team task management: boards, columns, drag-and-drop, members, and roles. A portfolio project showcasing **Next.js**, **REST API**, **PostgreSQL**, and **JWT authentication**.

---

## Features

- **Authentication** — register, login, access/refresh JWT, protected routes
- **Boards** — create, rename, delete (owner), human-readable URLs via **slug** (`/boards/product-launch`)
- **Kanban** — default Todo / In Progress / Done columns plus custom columns; tasks with description, due date, and assignee
- **Drag-and-drop** — move tasks between columns with optimistic UI (`@dnd-kit`)
- **Collaboration** — invite members, **OWNER** / **MEMBER** roles, RBAC on the API
- **Filtering** — tasks by assignee (including “Unassigned”)
- **UI** — light theme, responsive layout, horizontal kanban scroll with mouse drag

---

## Tech Stack

| Layer | Stack |
|-------|--------|
| Frontend | Next.js (App Router), TypeScript, Tailwind CSS, Zustand, @dnd-kit |
| Backend | Node.js, Express 5, TypeScript, Zod, bcrypt, jsonwebtoken |
| Database | PostgreSQL, Prisma ORM, migrations |
| Other | CORS, Helmet, monorepo (`frontend/` + `backend/`) |

---

## Architecture

```
┌─────────────┐     HTTPS/JSON      ┌─────────────┐     Prisma      ┌────────────┐
│  Next.js    │ ◄─────────────────► │  Express    │ ◄──────────────►│ PostgreSQL │
│  (port 3000)│   Bearer JWT        │  (port 4000)│                 │  (Neon)    │
└─────────────┘                     └─────────────┘                 └────────────┘
```

- **Frontend** — API client, Zustand stores (`auth`, `boards`), route guard
- **Backend** — routes → services → Prisma; auth and board-access middleware; refresh tokens stored hashed in the DB

---

## Repository Structure

```
team-task-board/
├── backend/          # Express API, Prisma schema, migrations, seed
├── frontend/         # Next.js UI, components, stores
└── README.md
```

---

## Quick Start

**Requirements:** Node.js 20+, PostgreSQL (local or [Neon](https://neon.tech)).

### Backend

```bash
cd backend
cp .env.example .env
# Set DATABASE_URL, JWT_SECRET, JWT_REFRESH_SECRET, FRONTEND_URL
npm install
npx prisma migrate deploy
npm run db:seed
npm run dev
```

Health check: `GET http://localhost:4000/health` → `{ "status": "ok", "db": "ok" }`

### Frontend

```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000`

### Demo account (after seed)

| Email | Password |
|-------|----------|
| `demo@team.local` | `demo1234_qw` |

The “Fill demo login” block on the sign-in page appears only when `NEXT_PUBLIC_SHOW_DEMO=true` in `.env.local`.

---

## Scripts

| Command | Location | Description |
|---------|----------|-------------|
| `npm run dev` | `backend/` / `frontend/` | Development server |
| `npm run build` | both | Production build |
| `npm run db:seed` | `backend/` | Demo users and boards |

---

## API Overview

| Prefix | Purpose |
|--------|---------|
| `/api/auth/*` | register, login, refresh, logout, me |
| `/api/boards/*` | board CRUD, members, columns, task filter |
| `/api/columns/*` | update/delete columns, create tasks |
| `/api/tasks/*` | task CRUD, `PATCH .../move` |

Board routes accept either internal **cuid** or **slug** as `:id`.

---

## Deployment

- **Frontend:** Vercel — set `NEXT_PUBLIC_API_URL`
- **Backend:** Render, Railway, or Fly.io — env vars from `.env.example`
- **Database:** Neon — run `npx prisma migrate deploy` before starting the API
- **Production:** set `FRONTEND_URL` for CORS; do **not** enable `NEXT_PUBLIC_SHOW_DEMO`

---

## Highlights (for resume)

- REST API and data modeling (users, boards, RBAC, tasks)
- Security: password hashing, JWT, refresh rotation, middleware-level authorization
- Modern frontend: App Router, client state, accessible Kanban UX
- Cloud PostgreSQL, migrations, and seed data for quick onboarding

---

## License

Private pet project. Code use by agreement with the author.
