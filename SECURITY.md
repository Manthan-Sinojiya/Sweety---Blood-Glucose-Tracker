# Security Review & Hardening Report – Sweety

## Summary of Checks & Fixes

| Area | Status | Details |
|---|---|---|
| **Passwords** | ✅ Fixed | `bcrypt` cost 12 (`SALT_ROUNDS = 12`). Minimum length raised to **8 characters** with at least one letter and one number (server Zod + client check). `password_hash` is never returned or logged. |
| **JWT** | ✅ Fixed | Startup fails immediately if `JWT_SECRET` is missing. Algorithm pinned to `HS256` on both `jwt.sign` and `jwt.verify`. Expiry enforced (`JWT_EXPIRES_IN`). |
| **Authorization** | ✅ Verified | Every `/api/readings` and `/api/reports` route requires `authMiddleware`. Every SQL query filters by `req.user.id`; accessing another user's ID returns `404`. |
| **SQL Injection** | ✅ Verified | All PostgreSQL queries use parameterized placeholders (`$1`, `$2`, ...). No string concatenation in SQL. |
| **Input Validation** | ✅ Fixed | Zod `.strict()` schemas reject unknown fields on auth and reading payloads. `:id` route params validated as positive integers; `?date=` queries validated as `YYYY-MM-DD`; `?month=` validated as `YYYY-MM`; `?page`/`?limit` validated as positive integers (`limit <= 100`). |
| **Body Size Limit** | ✅ Fixed | `express.json({ limit: '10kb' })` with `413` handling in `errorHandler.js`. |
| **Helmet & CORS** | ✅ Verified | `helmet()` enabled. CORS restricted to `CLIENT_URL` / `CLIENT_ORIGIN` from environment (no wildcard `*`). |
| **Rate Limiting** | ✅ Fixed | `express-rate-limit` added: strict limit (**10 requests / 15 min**) on `/api/auth/login` and `/api/auth/register`, general limit (**200 requests / 15 min**) on `/api/*`. |
| **Login Enumeration & Timing** | ✅ Fixed | Login always returns generic `"Wrong email or password."` (`401`) and runs `bcrypt.compare` against a dummy hash when the email does not exist. |
| **Error Handler** | ✅ Verified | Centralised `errorHandler.js` never leaks stack traces or raw database errors to clients. |
| **Client Security** | ✅ Fixed | No `dangerouslySetInnerHTML` used anywhere. Added `401` Axios response interceptor to clear auth state and redirect to `/login`. |
| **Secrets & `.env`** | ✅ Verified | `.env` is listed in `.gitignore` and untracked (`git ls-files` confirms only `.env.example` is tracked). |

## `npm audit` Results

- **Server (`npm audit`):** 5 transitive vulnerabilities (`2 moderate`, `2 high`, `1 critical`) — concentrated in dev/tooling dependencies (`nodemon`/`tar`/`glob`/`rimraf`) and `bcrypt` build tooling (`node-pre-gyp`). Production runtime dependencies (`express`, `pg`, `jsonwebtoken`, `zod`, `helmet`, `cors`, `express-rate-limit`) have no direct unpatched advisories.
- **Client (`npm audit`):** 8 transitive vulnerabilities (`5 moderate`, `1 high`, `2 critical`) — in build/dev dependencies (`vite`/`esbuild`/`rollup`/`jsdom` ecosystem). Not shipped to production runtime except compiled static assets.

## Client Token Storage Note

The frontend currently stores the JWT in `localStorage` (`sweety_auth`). While convenient for a simple SPA, `localStorage` is readable by any JavaScript running on the origin (XSS risk). For a production medical application, the recommended improvement is storing the JWT in an **`httpOnly`, `Secure`, `SameSite=Lax` cookie** set by the server, paired with CSRF protection.

## Automated Security Tests

Added [`server/tests/security.test.js`](server/tests/security.test.js) covering:
- Missing, invalid, and expired JWT tokens → `401`
- Cross-user reading access → `404`
- SQL-injection-style payloads in `:id` and `?date=` → `400`
- Unknown body fields → `400`
- Oversized request body (`> 10kb`) → `413`
- Auth rate limiting → `429`
