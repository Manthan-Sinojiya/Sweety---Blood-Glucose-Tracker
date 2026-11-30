# 🍬 Sweety – Blood Glucose Tracker

A clean, full-stack blood glucose tracking app built with **Node.js + Express**, **PostgreSQL**, and **React (Vite)**.

---

## Overview

Sweety lets users log up to four blood-glucose readings per day (morning / after breakfast / after lunch / after dinner), and view daily, month-to-date, and previous-month summaries.

---

## Live Demo

- **Live URL:** https://sweety-blood-glucose-tracker-56kz.onrender.com
- **Demo login:** `demo@sweety.com` / `Demo@123`
- > Hosted on Render's free plan, so the first load may take 30-60 seconds while the server wakes up.

---

## Features

- **Authentication:** Register and login with `bcrypt`-hashed passwords, JWT protection on all `/api/readings` and `/api/reports` routes, and strict per-user data isolation (`404` for other users' IDs).
- **Readings CRUD:** Add, view, edit, and delete blood glucose readings across 4 daily slots (`Morning (fasting)`, `After breakfast`, `After lunch`, `After dinner`).
- **Validation Rules (enforced on server & mirrored on client):**
  - Missing value: `"Please enter a glucose value."`
  - Out of range (whole number 40–600): `"Value must be between 40 and 600 mg/dl."`
  - Duplicate slot on same date: `"You already have a(n) <Slot> reading for this date."`
  - More than 4 readings in a day: `"You can add only 4 readings per day."`
  - Future date: `"Date cannot be in the future."`
- **Reports:** Daily (with reading list), Month-to-date, and Previous-month summaries showing Highest, Lowest, Average (1 decimal), and Count.
- **Friendly Empty States:** Clear messages when no readings exist for a day, report period, or chart month.

---

## Architecture

### Folder Structure

```text
sweety/
├── server/src/
│   ├── config/        # env.js (Zod startup validation), db.js (pg Pool)
│   ├── constants/     # readings.js (slots, limits, exact messages)
│   ├── controllers/   # Thin HTTP handlers wrapped in asyncHandler
│   ├── db/            # schema.sql, migrations/, seed.js
│   ├── middleware/    # auth.js, validate.js, errorHandler.js
│   ├── repositories/  # Parameterized SQL queries only
│   ├── routes/        # Express routers with validate(...) middleware
│   ├── services/      # Business logic
│   ├── utils/         # AppError, asyncHandler, date.js
│   └── validators/    # Zod schemas & domain assertions
└── client/src/
    ├── api/           # client.js (Axios + 401 auto-logout), auth.js, readings.js, reports.js
    ├── components/    # ui/, layout/, readings/, reports/, charts/
    ├── constants/     # readings.js (mirrored slots, limits, messages)
    ├── context/       # AuthContext.jsx
    ├── hooks/         # useAuth, useReadings, useReports, useToast
    ├── pages/         # Lazy-loaded routes (Home, Login, Register, Dashboard, Reports, NotFound)
    └── utils/         # date.js, glucose.js
```

### How to Add a New API Route
1. Define Zod schemas in `server/src/validators/`.
2. Add SQL queries in `server/src/repositories/` (parameterized `$1, $2` only).
3. Add business logic in `server/src/services/` (throw `AppError` on domain errors).
4. Add a thin `asyncHandler` controller in `server/src/controllers/`.
5. Wire the route in `server/src/routes/` using `auth` and `validate(...)` middleware, then add tests in `server/tests/`.

### How to Add a New UI Component
1. Place generic primitives in `client/src/components/ui/` or feature components in `readings/`, `reports/`, or `charts/`.
2. Put any data-fetching/state logic in `client/src/hooks/` and API calls in `client/src/api/`.
3. Add CSS classes in `client/src/index.css` (using CSS variables, no inline styles) and add unit tests in `client/src/tests/`.

---

## Prerequisites

| Tool       | Version |
|------------|---------|
| Node.js    | 18+     |
| npm        | 9+      |
| PostgreSQL | 14+     |
| Docker     | (optional, for the DB) |

---

## Install

```bash
# 1. Clone
git clone https://github.com/Manthan-Sinojiya/Sweety---Blood-Glucose-Tracker.git
cd Sweety---Blood-Glucose-Tracker

# 2. Install server deps
cd server && npm install && cd ..

# 3. Install client deps
cd client && npm install && cd ..
```

---

## Database Setup

### Option A – Docker (recommended, full stack)

```bash
cp .env.example .env   # set POSTGRES_PASSWORD and JWT_SECRET
docker compose up --build
```

This starts PostgreSQL (with a healthcheck + named volume), the Express API (runs `db:init` automatically), and the React client (served by nginx on `http://localhost:5173`).

### Option B – Local Postgres

```bash
psql -U postgres -c "CREATE USER sweety WITH PASSWORD 'sweety_pass';"
psql -U postgres -c "CREATE DATABASE sweety OWNER sweety;"
psql -U postgres -c "CREATE DATABASE sweety_test OWNER sweety;"
```

### Apply schema

```bash
cd server
cp ../.env.example .env     # then edit server/.env with your values
npm run db:init              # applies schema.sql to DATABASE_URL
```

### Seed demo data

```bash
npm run seed
# Creates demo@sweety.com / Demo@123 with ~45 days of readings
```

---

## Running the App

### Server (Express API)

```bash
cd server
npm run dev      # nodemon, hot-reload on port 4000
# or
npm start        # production
```

### Client (React / Vite)

```bash
cd client
npm run dev      # Vite dev server on http://localhost:5173
```

> The Vite dev server proxies `/api/*` to `http://localhost:4000`, so no CORS issues during development.

---

## Running Tests

### Backend (Jest + Supertest)

```bash
cd server
npm test
```

Tests use `TEST_DATABASE_URL` and are isolated from your main DB. The suite covers:

- Auth: register, login, password hashing, duplicate email
- Validation: all 5 error messages
- User isolation: B cannot read/edit/delete A's readings
- Security: missing/invalid/expired JWT (401), SQLi param rejection (400), strict unknown-field rejection, 10kb body limit (413), auth rate limiting (429)
- Pagination: page size, page 2, invalid params
- Chart endpoint: monthly daily averages and invalid month format
- Date-range helpers: month-end, January edge-case, leap-year February
- Reports: empty state (count 0, null averages), aggregate correctness, rounding to 1 dp

### Frontend (Vitest + React Testing Library)

```bash
cd client
npm test
```

Covers the landing page, Login & Register flows, route guards, `ReadingForm` (all 5 validation rules & API submission), `ReadingList` colour-coded badges, `ReportCard` labels, skeleton loaders, `Button`, `ConfirmDialog`, `SlotPicker`, and `utils/date.js` / `utils/glucose.js` helpers.

### Linting & Formatting

```bash
cd server && npm run lint
cd client && npm run lint
```

---

## Bonus Tasks Completed

- **Pagination on `GET /api/readings`**: supports `?page=1&limit=20` (max `limit=100`, positive integer validation) returning `{ data, pagination: { page, limit, total, totalPages } }`, with Previous / Next controls in the Dashboard.
- **Monthly Glucose Line Chart**: `GET /api/readings/chart?month=YYYY-MM` returns daily averages for the selected month, rendered with Recharts on the Reports page.
- **Full-Stack Docker Setup**: `server/Dockerfile`, `client/Dockerfile` (Vite + nginx), and `docker-compose.yml` (`postgres` with healthcheck + named volume, `server`, `client`). Run with `docker compose up --build`.
- **Frontend Tests**: Vitest + React Testing Library + jest-dom (`cd client && npm test`).

---

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/register` | No | Create account |
| POST | `/api/auth/login` | No | Login → JWT |
| GET | `/api/readings` | ✅ | List readings (`?date=YYYY-MM-DD&page=1&limit=20`) |
| GET | `/api/readings/chart` | ✅ | Daily average readings for a month (`?month=YYYY-MM`) |
| POST | `/api/readings` | ✅ | Add reading |
| PUT | `/api/readings/:id` | ✅ | Update reading |
| DELETE | `/api/readings/:id` | ✅ | Delete reading |
| GET | `/api/reports` | ✅ | Daily / MTD / Previous month (`?date=YYYY-MM-DD`) |
| GET | `/api/health` | No | Health check |

All error responses: `{ "message": "..." }`

---

## Demo Credentials

| Field    | Value             |
|----------|-------------------|
| Email    | demo@sweety.com   |
| Password | Demo@123          |

---

## Screenshots

### Landing Page
![Sweety Landing Page](./docs/screenshots/01-landing-page.jpg)

### Login
![Sweety Login](./docs/screenshots/02-login.jpg)

### Registration
![Sweety Registration](./docs/screenshots/03-registration.jpg)

### Dashboard
![Sweety Dashboard](./docs/screenshots/04-dashboard.png)

### Reading Add
![Sweety Add Reading](./docs/screenshots/05-reading-add.png)

### Report & Chart
![Sweety Report and Chart](./docs/screenshots/06-report-chart.png)

---

## Security, Audit & Progress Checklist

- Code quality audit: [AUDIT.md](./AUDIT.md)
- Security audit & hardening report: [SECURITY.md](./SECURITY.md) (`bcrypt` cost 12, 8+ char alphanumeric passwords, `HS256` JWT pinning + startup secret check, strict Zod schemas, `10kb` JSON limit, `helmet`, restricted CORS, `express-rate-limit`, and `401` auto-logout).
- Project progress checklist: [CHECKLIST.md](./CHECKLIST.md) (check progress with `cd server && npm run checklist`).
- SEO deployment note: replace `YOUR_DOMAIN` in `client/public/robots.txt`, `client/public/sitemap.xml`, and `client/index.html` (or set `SITE_URL` in `.env`) before deploying.

---

## Notes & Assumptions

### Assumptions

- **Date handling**: dates use the **server's calendar date** (`new Date().toISOString().slice(0,10)`) and are stored as PostgreSQL `DATE` values in `YYYY-MM-DD` strings. This avoids timezone shifts entirely. The client uses the same `YYYY-MM-DD` local string.
- **Previous month**: "previous month" means the **full calendar month** before the selected date's month. E.g. selecting any day in November → October 1–31. Selecting any day in January → December 1–31 of the prior year.
- **Edit rules**: on edit, the existing reading is excluded from duplicate-slot and max-4-per-day checks, so updating a reading's value without changing its slot always succeeds.
- **Report date in future**: the reports API silently clamps a future `?date=` to today.
- **Value type**: glucose values are stored as `INTEGER`. Fractional values (e.g. 95.5) are rejected by Zod as not a whole number.

### What I'd improve with more time

- **Redis caching** – cache monthly report aggregates and chart data per user, invalidating on reading create/update/delete.
- **BullMQ reminders** – background job queues to send gentle meal-time or daily glucose logging reminders.
- **Doctor role** – read-only clinician accounts where patients can explicitly share their reports.
- **Refresh tokens & `httpOnly` cookies** – short-lived access tokens with rotating refresh tokens stored in `httpOnly` cookies instead of `localStorage`.
- **Email verification** – confirm email on register before allowing login.
