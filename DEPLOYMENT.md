# Deployment guide

## 1. Environment variables
Copy `.env.example` to `.env` (local) or set the same variables in your host's dashboard:

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string (required) |
| `NODE_ENV` | `production` on the server |
| `PORT` | Port to listen on (host usually sets it) |
| `CORS_ORIGINS` | Frontend URL(s), comma separated |
| `TRUST_PROXY` | `true` behind a proxy / load balancer |
| `COOKIE_SAMESITE` | `none` if frontend and API are on different sites (HTTPS required), else `lax` |

## 2. Local setup
```bash
npm install
npx prisma migrate deploy   # creates ADMIN, ... and SESSIONS tables
npx prisma generate
npm run seed                # admin@gmail.com / admin123 / name "admin"
npm run start:dev
```

## 3. Production
```bash
npm ci
npx prisma generate
npm run build
npx prisma migrate deploy
npm run seed        # once; then CHANGE the admin password
npm run start:prod
```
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

## 5. Security checklist
- Change the seeded password (`admin123`) before going live.
- Use a strong database password; never commit `.env`.
- Serve over HTTPS (session cookie is `Secure` + `HttpOnly`).
