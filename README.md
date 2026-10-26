<<<<<<< HEAD
# Saffron Table: Restaurant Table Reservation

A web app where guests book a table for a time range and the restaurant's admin manages tables and reservations. Two guests can never hold the same table at overlapping times.

## Repository layout

The project lives in two branches. Each branch is a complete, separate project at its root.

| Branch | Contains | Stack | Deployed on |
|---|---|---|---|
| `backend` | REST API, database schema and migrations | NestJS 12, Prisma 6, PostgreSQL | Render (Node service) |
| `frontend` | Guest booking site and admin screens | Next.js 16, React 19, Tailwind CSS 4 | Vercel |

Run the commands below from the root of the branch you are working on.

## Features

**Guests (no account needed)**
- Choose a date and a time range (11:00 to 23:00, 30-minute steps, at least 1 hour), with quick picks for lunch, afternoon and dinner.
- See which tables are free for the whole range, with seat counts.
- Book with name, phone, optional email and special requests, then get a confirmation page.

**Admin (sign-in required)**
- Overview of today's bookings and totals.
- Full reservation list with customer and table details.
- Add, edit and delete tables.

## How double booking is prevented

A table cannot be reserved twice for overlapping times. This is checked three times, so a stale screen or two simultaneous requests cannot slip through:

1. **Fresh check in the browser.** Right before saving, the booking form asks the server for availability again.
2. **Check in the API.** `POST /reservations` looks for an overlapping booking inside a database transaction and answers `409` if it finds one.
3. **Database constraint.** An exclusion constraint on the reservations table rejects overlaps even if two requests arrive at the same moment.

Ranges are half-open, so a booking that ends at 19:00 does not block one that starts at 19:00.

## Security

- Admin sessions use an HTTP-only cookie stored in the database (14 days maximum, 3 days idle).
- Admin sign-in is limited to 5 attempts per 10 minutes, counted per IP address and per email. The sixth attempt gets `429` with a `Retry-After` header, and the login form shows a countdown.
- All API routes require a session except the public ones listed below.
- Input is validated and unknown fields are rejected.

## API overview

| Method and path | Access | Purpose |
|---|---|---|
| `GET /health` | public | Liveness and database check |
| `GET /tables/availability?date=&start_time=&end_time=` | public | Tables with `available` and `booked_ranges` |
| `POST /reservations` | public | Create a booking (`409` on overlap) |
| `POST /auth/sign-in` | public | Admin sign-in (`429` after too many attempts) |
| `GET /auth/me` | admin | Current admin |
| `POST /auth/sign-out` | admin | End the session |
| `GET /admin/dashboard` | admin | Totals for the overview |
| `GET /admin/reservations` | admin | Reservations with customer and table |
| `GET /admin/tables` | admin | Tables for the management page |
| `POST /tables`, `PATCH /tables/:id`, `DELETE /tables/:id` | admin | Manage tables |

## Run it locally

You need Node.js 22 or newer and a PostgreSQL database.

### Backend (`backend` branch)

```bash
npm ci
cp .env.example .env        # then fill in DATABASE_URL and the values below
npx prisma generate
npx prisma migrate deploy
npm run seed                # creates the first admin (see the note below)
npm run start:dev           # http://localhost:3000
```

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string (required) |
| `CORS_ORIGINS` | Frontend address, comma separated, with no trailing slash |
| `COOKIE_SECURE` | Set to `false` only for local development over plain HTTP |
| `COOKIE_SAMESITE` | `none` if the frontend and API are on different domains, otherwise `lax` |
| `TRUST_PROXY` | `true` behind a proxy or load balancer (needed for correct client IPs) |
| `LOGIN_RATE_LIMIT_MAX`, `LOGIN_RATE_LIMIT_WINDOW_MINUTES` | Optional. Defaults are 5 and 10 |

The seed script reads its admin email and password from `prisma/seed.mjs`. Set your own before seeding any shared or live database, and never keep a real password in the repository.

### Frontend (`frontend` branch)

```bash
npm ci
echo NEXT_PUBLIC_API_URL=http://localhost:3000 > .env
npm run dev -- -p 3001      # http://localhost:3001
```

`NEXT_PUBLIC_API_URL` is baked in at build time, so redeploy after changing it. Add the frontend address (for example `http://localhost:3001`) to `CORS_ORIGINS` on the backend.

## Tests

```bash
npm test                    # backend: unit tests with Vitest
npm run lint                # frontend: ESLint
```

## Deploy

**Backend on Render (Node service)**

| Setting | Value |
|---|---|
| Branch | `backend` |
| Build command | `npm ci --include=dev && npm run build:render` |
| Start command | `npm run start:render` |
| Health check path | `/health` |
| Environment | `DATABASE_URL`, `NODE_ENV=production`, `NODE_VERSION=22`, `CORS_ORIGINS`, `TRUST_PROXY=true`, `COOKIE_SAMESITE` |

The start command applies pending database migrations and then starts the API. A `Dockerfile` is also included for hosts that run containers.

**Frontend on Vercel**

Set the production branch to `frontend` and add `NEXT_PUBLIC_API_URL` set to your Render address for Production and Preview. Use the stable branch address in the backend's `CORS_ORIGINS`, because every deployment also gets its own one-off address.

## Project notes

- The restaurant's time zone is fixed at UTC+3. The frontend and backend both use this offset to decide whether a booking is in the past.
- The login rate limiter keeps its counters in memory, so run the backend as a single instance. Counters reset on restart.
- The backend architecture diagram is in `docs/` on the `backend` branch, and the frontend guide is in `docs/FRONTEND_GUIDE.md` on the `frontend` branch.

## License

Private project. All rights reserved.
=======
This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
>>>>>>> master
