# Deployment guide

## 1. Environment variables
Copy `.env.example` to `.env` (local) or set the same variables in your host's dashboard:

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string for application queries (required; pooled is fine) |
| `DIRECT_URL` | Direct, unpooled PostgreSQL connection string for Prisma migrations (required; do not use a `-pooler` hostname) |
| `NODE_ENV` | `production` on the server |
| `PORT` | Port to listen on (host usually sets it) |
| `CORS_ORIGINS` | Frontend URL(s), comma separated |
| `TRUST_PROXY` | `true` behind a proxy / load balancer |
| `COOKIE_SAMESITE` | `none` if frontend and API are on different sites (HTTPS required), else `lax` |
| `NEXT_CACHE_REVALIDATION_URL` | Frontend server's `/api/internal/revalidate-public-content` URL |
| `PUBLIC_CACHE_REVALIDATION_SECRET` | Shared server-only secret used to authenticate cache invalidation callbacks |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | One-time admin provisioning with `npm run seed:admin`; use a strong password |

## 2. Local setup
```bash
npm install
npx prisma migrate deploy   # creates ADMIN, ... and SESSIONS tables
npx prisma generate
npm run seed                # admin@gmail.com / admin123 / name "admin"
npm run start:dev
```

`npm run seed` adds demo data and resets existing bookings and layout items.
Run it only against a disposable development database. To provision or reset
only an admin account without touching application data, set `ADMIN_NAME`,
`ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `.env`, then run `npm run seed:admin`.

## 3. Production
```bash
npm ci
npx prisma generate
npm run build
npx prisma migrate deploy
npm run seed:admin  # once, with ADMIN_* set and DATABASE_URL targeting production
npm run start:prod
```

Do not run `npm run seed` in production: it uses the public demo credentials
and deletes existing bookings and layout items. `seed:admin` creates or resets
only the account matching `ADMIN_EMAIL`; run it again only when intentionally
changing that account's password or active status.

### Deploy as a Node service on Render (no Docker)
`render.yaml` in the repo root describes the service. Either create it with
**New > Blueprint**, or make a **Web Service** by hand with runtime **Node** and:

| Setting | Value |
|---|---|
| Build command | `npm ci --include=dev && npm run build:render` |
| Start command | `npm run start:render` |
| Health check path | `/health` |
| Env vars | `DATABASE_URL`, `DIRECT_URL`, `NODE_ENV=production`, `NODE_VERSION=22`, `CORS_ORIGINS`, `TRUST_PROXY=true`, `COOKIE_SAMESITE` |

`start:render` applies pending migrations using `DIRECT_URL` and then starts the
API. Set `DATABASE_URL` to the pooled Neon URL for application traffic and
`DIRECT_URL` to the direct (unpooled) Neon URL. Locally, set both in `.env`;
Render requires both as service environment variables. Run
`npm run seed:admin` once from your own machine with the production
`DATABASE_URL` and `ADMIN_*` values configured. Do not set
`COOKIE_SECURE=false` in production.
The login rate limiter keeps its counters in memory, so run a single instance.
Set `NEXT_CACHE_REVALIDATION_URL` and `PUBLIC_CACHE_REVALIDATION_SECRET` in the
backend deployment, and set the same secret in the frontend deployment. The
backend requires both variables in production; generate a long random secret
and never expose it as a `NEXT_PUBLIC_` variable. If invalidation fails after a
content write, the write remains successful and the admin UI reports that the
public refresh is pending.

Or with Docker:
```bash
docker build -t reservation-backend .
docker run -p 3000:3000 --env-file .env -e NODE_ENV=production reservation-backend
```
The container applies migrations on start. Run the seed once separately.

## 4. Endpoints
- `GET  /health`        – liveness + database check (public)
- `POST /auth/sign-in`  – `{ "email", "password" }`, sets session cookie (public)
- `GET  /auth/me`       – current admin (needs cookie)
- `POST /auth/sign-out` – ends session (needs cookie)

Sessions are stored in the `SESSIONS` table, so they survive restarts and work
with multiple server instances.

`GET /auth/me` returns 401 when no session cookie is present; the frontend
redirects to the login page in that case. A 401 from `POST /auth/sign-in` means
the admin is missing/inactive or the supplied credentials do not match. If
sign-in returns 200 but `/auth/me` returns 401, check that the browser accepts
the session cookie: use `COOKIE_SAMESITE=none` for cross-site HTTPS deployments
and list the exact frontend origin in `CORS_ORIGINS`.

## 5. Security checklist
- Do not use the development seed account (`admin@gmail.com` / `admin123`) in production.
- Use a strong database password; never commit `.env`.
- Serve over HTTPS (session cookie is `Secure` + `HttpOnly`).
