# Sweety – Project Progress & Security Checklist

**Progress:** 45/49 complete (92%)

## 1. Required Features
- [x] Register (`POST /api/auth/register`) — Status: Done | Notes: Lowercases email, 8+ char alphanumeric password
- [x] Login (`POST /api/auth/login`) — Status: Done | Notes: Returns JWT + user object
- [x] Password hashing (`bcrypt`) — Status: Done | Notes: Cost 12 (`SALT_ROUNDS = 12`)
- [x] User data isolation — Status: Done | Notes: Every query filters by `req.user.id`; other IDs return `404`
- [x] Add, view, edit, delete readings — Status: Done | Notes: Full CRUD in `readings.service.js` & Dashboard
- [x] All 5 validation messages — Status: Done | Notes: Missing value, 40–600, duplicate slot, max 4/day, future date
- [x] Daily, month-to-date, previous-month reports — Status: Done | Notes: SQL aggregates + pure `dateRanges.js`
- [x] Friendly empty states — Status: Done | Notes: Readings list, Reports, and Monthly Chart
- [x] Seed script (`npm run seed`) — Status: Done | Notes: Idempotent; `demo@sweety.com` / `Demo@123` (120+ readings)

## 2. Bonus Tasks
- [x] Pagination (`?page=&limit=`) — Status: Done | Notes: Validated positive integers, max limit 100, Previous/Next UI
- [x] Monthly line chart — Status: Done | Notes: `GET /api/readings/chart?month=YYYY-MM` + Recharts
- [x] Docker full-stack setup — Status: Done | Notes: `server/Dockerfile`, `client/Dockerfile` (nginx), `docker-compose.yml` (`docker` CLI not installed locally to test live build)
- [x] Frontend tests — Status: Done | Notes: Vitest + React Testing Library + jest-dom (`npm test` in `client/`)

## 3. UI / UX & Accessibility
- [x] One-page landing Home page (`/`) — Status: Done | Notes: Sticky navbar, hero SVG, features, steps, about, FAQ, CTA, footer
- [x] Zero-scroll Login & Register — Status: Done | Notes: `100dvh` layout, compact mobile card, desktop split panel
- [x] Redesigned Dashboard — Status: Done | Notes: Sidebar/bottom nav, 4 overview stats, date arrows, progress bar, chart
- [x] Redesigned Reports — Status: Done | Notes: 3 segmented tabs, 4 stat cards with badges, daily table, print CSS
- [x] Skeleton loaders — Status: Done | Notes: `Skeleton`, `StatCardSkeleton`, `ListRowSkeleton`, `ChartSkeleton`, `ReportSkeleton`, `aria-busy`
- [x] Responsive design (360, 768, 1366) — Status: Done | Notes: Mobile-first CSS grids
- [x] Favicon & Logo — Status: Done | Notes: `logo.svg`, `favicon.svg`, `site.webmanifest`, `<Logo />`
- [x] Accessibility — Status: Done | Notes: Input labels, `:focus-visible`, `aria-label`, `prefers-reduced-motion`

## 4. Testing & Build
- [x] Server tests pass — Status: Done | Notes: 5/5 suites, 41/41 tests passed (91.58% statement coverage)
- [x] Client tests pass — Status: Done | Notes: 2/2 files, 19/19 tests passed
- [x] Client build has no warnings — Status: Done | Notes: `vite build` succeeds with 0 chunk warnings (`vendor` 162 kB, `charts` 425 kB, lazy routes)
- [ ] No browser console errors — Status: Pending | Notes: Chrome remote debugging (`DevToolsActivePort`) not enabled on host
- [ ] Manual end-to-end browser flow — Status: Pending | Notes: Needs local browser session (`npm run dev` on server & client)

## 5. Security
- [x] `bcrypt` hashing (cost >= 10) — Status: Done | Notes: Cost 12
- [x] `JWT_SECRET` from env (fail on startup) — Status: Done | Notes: Startup throws if missing
- [x] Token verified on protected routes — Status: Done | Notes: `HS256` pinned in `auth.js`
- [x] Queries filtered by `user_id` — Status: Done | Notes: Verified in `readings.test.js` & `security.test.js`
- [x] Parameterized SQL (`$1`, `$2`) — Status: Done | Notes: Zero string concatenation
- [x] Input validation (body, params, query) — Status: Done | Notes: Strict Zod schemas + param/query checks
- [x] Body size limit (`10kb`) — Status: Done | Notes: `express.json({ limit: '10kb' })` -> `413`
- [x] `helmet` enabled — Status: Done | Notes: Configured in `app.js`
- [x] Restricted CORS — Status: Done | Notes: `CLIENT_URL` / `CLIENT_ORIGIN`, no `*`
- [x] Rate limiting (`express-rate-limit`) — Status: Done | Notes: 10/15m on auth, 200/15m on `/api`
- [x] Generic login errors & constant-time compare — Status: Done | Notes: Dummy bcrypt compare for unknown emails
- [x] No stack traces in production — Status: Done | Notes: Central `errorHandler.js`
- [ ] `npm audit` clean — Status: Documented | Notes: 5 server / 8 client transitive advisories in dev/build deps (see `SECURITY.md`)
- [x] `.env` not committed — Status: Done | Notes: `.gitignore` verified via `git ls-files`
- [x] `401` auto-logout on client — Status: Done | Notes: Axios response interceptor in `api.js`

## 6. SEO
- [x] `robots.txt` — Status: Done | Notes: Disallows `/dashboard` and `/api/`
- [x] `sitemap.xml` — Status: Done | Notes: Lists `/`, `/login`, `/register` only
- [x] Meta tags, Open Graph, canonical — Status: Done | Notes: `index.html` + `og-image.png` (1200x630) + JSON-LD
- [x] `noindex` on private/auth pages — Status: Done | Notes: `<PageMeta noindex />` on `/dashboard`, `/reports`, `/login`, `/register`

## 7. Submission
- [x] Public GitHub repo with regular commits — Status: Done | Notes: Pushed to `main` after every task
- [x] `README.md` (install, DB setup, run, tests, notes) — Status: Done | Notes: Complete
- [x] `.env.example` (no real secrets) — Status: Done | Notes: Includes `SITE_URL`
- [ ] Screenshots / screen recording — Status: Pending | Notes: Placeholder ready in `README.md`

## Known Issues / Next Improvements
- Code-split `MonthlyChart` (`React.lazy`) to eliminate the Vite `> 500 kB` chunk warning.
- Move JWT from `localStorage` to `httpOnly` cookie + CSRF token for production XSS defence.
- Run `docker compose up --build` and a live browser walkthrough on a machine with Docker and Chrome available.
