# Team Task Board

Full-stack Kanban-додаток для командної роботи з задачами: дошки, колонки, drag-and-drop, учасники та ролі. Pet-project, що демонструє роботу з **React/Next.js**, **REST API**, **PostgreSQL** та **JWT-автентифікацією**.

---

## Основний функціонал

- **Облікові записи** — реєстрація, вхід, access/refresh JWT, захищені маршрути
- **Дошки** — створення, перейменування, видалення (owner), людинозрозумілі URL через **slug** (`/boards/product-launch`)
- **Kanban** — колонки Todo / In Progress / Done (і додаткові), задачі з описом, дедлайном, assignee
- **Drag-and-drop** — перенесення задач між колонками з optimistic UI (`@dnd-kit`)
- **Співпраця** — запрошення учасників на дошку, ролі **OWNER** / **MEMBER**, RBAC на API
- **Фільтрація** — задачі за assignee (включно з «Unassigned»)
- **UI** — світла тема, responsive layout, горизонтальний скрол kanban з перетягуванням мишею

---

## Технології

| Шар | Стек |
|-----|------|
| Frontend | Next.js (App Router), TypeScript, Tailwind CSS, Zustand, @dnd-kit |
| Backend | Node.js, Express 5, TypeScript, Zod, bcrypt, jsonwebtoken |
| База даних | PostgreSQL, Prisma ORM, міграції |
| Інше | CORS, Helmet, monorepo (`frontend/` + `backend/`) |

---

## Архітектура

```
┌─────────────┐     HTTPS/JSON      ┌─────────────┐     Prisma      ┌────────────┐
│  Next.js    │ ◄─────────────────► │  Express    │ ◄──────────────►│ PostgreSQL │
│  (port 3000)│   Bearer JWT        │  (port 4000)│                 │  (Neon)    │
└─────────────┘                     └─────────────┘                 └────────────┘
```

- **Frontend**: клієнтський API-шар, Zustand stores (`auth`, `boards`), захист маршрутів через guard
- **Backend**: шар routes → services → Prisma; middleware для auth і доступу до дошки; refresh-токени в БД (hash)

---

## Структура репозиторію

```
team-task-board/
├── backend/          # Express API, Prisma schema, migrations, seed
├── frontend/         # Next.js UI, components, stores
└── README.md
```

---

## Швидкий старт

**Потрібно:** Node.js 20+, PostgreSQL (локально або [Neon](https://neon.tech)).

### 1. Backend

```bash
cd backend
cp .env.example .env
# DATABASE_URL, JWT_SECRET, JWT_REFRESH_SECRET, FRONTEND_URL
npm install
npx prisma migrate deploy
npm run db:seed
npm run dev
```

Перевірка: `GET http://localhost:4000/health` → `{ "status": "ok", "db": "ok" }`

### 2. Frontend

```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev
```

Відкрити: `http://localhost:3000`

### Демо-обліковий запис (після seed)

| Email | Password |
|-------|----------|
| `demo@team.local` | `demo1234_qw` |

Блок «Fill demo login» на сторінці входу показується лише якщо в `.env.local` задано `NEXT_PUBLIC_SHOW_DEMO=true`.

---

## Корисні команди

| Команда | Де | Опис |
|---------|-----|------|
| `npm run dev` | `backend/` / `frontend/` | Dev-сервер |
| `npm run build` | обидва | Production build |
| `npm run db:seed` | `backend/` | Демо-користувачі та дошки |

---

## API (огляд)

| Префікс | Призначення |
|---------|-------------|
| `/api/auth/*` | register, login, refresh, logout, me |
| `/api/boards/*` | CRUD дошок, members, columns, фільтр задач |
| `/api/columns/*` | оновлення/видалення колонок, створення задач |
| `/api/tasks/*` | CRUD задач, `PATCH .../move` |

Доступ до дошки: параметр `:id` у URL API — **cuid** або **slug**.

---

## Деплой (орієнтир)

- **Frontend:** Vercel / статичний хост Next.js — `NEXT_PUBLIC_API_URL`
- **Backend:** Render, Railway, Fly.io — env з `.env.example`
- **DB:** Neon + `npx prisma migrate deploy` перед стартом API
- Production: задати `FRONTEND_URL` для CORS; не вмикати `NEXT_PUBLIC_SHOW_DEMO`

---

## Що демонструє проєкт (для резюме)

- Проектування REST API та моделі даних (користувачі, дошки, RBAC, задачі)
- Безпека: хеш паролів, JWT, refresh rotation, перевірка прав на рівні middleware
- Сучасний frontend: App Router, клієнтський state, доступний Kanban UX
- Робота з PostgreSQL у хмарі, міграції та seed для швидкого онбордингу

---

## Ліцензія

Приватний pet-project. Використання коду — за домовленістю з автором.
