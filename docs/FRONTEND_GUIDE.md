# Frontend Guide: Restaurant Table Reservation

Welcome! This guide explains how the frontend is organised, what each folder and file is for, and how to add features without breaking things. Read it once, then use it as a reference.

## 1. What we are building

Two experiences in one Next.js app:

- **Guests (public):** book a table with no account. Pick a date and a time range, see which tables are **Available** or **Unavailable**, enter details, get a confirmation.
- **Admin (private):** sign in, see an overview, view all reservations, and manage tables.

The backend is a separate NestJS + Prisma + PostgreSQL project. This app only talks to it over HTTP.

## 2. Tech stack

| Tool | What it is for |
|---|---|
| Next.js (App Router) + TypeScript | Pages, routing, server and client components |
| Tailwind CSS + shadcn/ui | Styling and ready-made accessible components |
| react-hook-form + zod | Forms and validation (rules mirror the backend DTOs) |
| TanStack Query | Fetching, caching and refreshing server data |
| date-fns | Date and time maths |

## 3. Getting started

```bash
npm install
cp .env.example .env.local     # then edit the values
npm run dev                    # http://localhost:3001 (backend uses 3000)
```

`.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:3000
```

The backend must be running, and its `CORS_ORIGINS` must contain this app's URL (for example `http://localhost:3001`). Demo admin login (local only): `admin@gmail.com` / `admin123`.

## 4. Folder structure

```
.env.local
next.config.ts
src/
├── app/
├── components/
├── lib/
├── hooks/
├── types/
└── middleware.ts
```

### 4.1 `src/app/`: pages and routing

Each folder is a URL. A folder in parentheses, like `(public)`, groups files without changing the URL.

| Path | URL | Purpose |
|---|---|---|
| `layout.tsx` | all | Root layout: fonts, `<Providers>`. Stays a server component. |
| `globals.css` | all | Design tokens (colours, radius) for light and dark mode. |
| `loading.tsx`, `error.tsx`, `not-found.tsx` | all | Skeleton, error screen and 404 page. `error.tsx` must be `"use client"`. |
| `(public)/layout.tsx` | guest pages | Guest header and page width. |
| `(public)/page.tsx` | `/` | The **Book a table** page. |
| `(public)/confirmation/page.tsx` | `/confirmation` | Success screen. Reads `ref`, `date`, `from`, `to`, `table` from the URL. Never put private data in the URL. |
| `admin/login/page.tsx` | `/admin/login` | Admin sign-in form. |
| `admin/(dashboard)/layout.tsx` | `/admin/*` | Admin shell (tabs or sidebar) and the **real auth check**. |
| `admin/(dashboard)/page.tsx` | `/admin` | Overview: stats and today's bookings. |
| `admin/(dashboard)/reservations/page.tsx` | `/admin/reservations` | Searchable list of all reservations. |
| `admin/(dashboard)/tables/page.tsx` | `/admin/tables` | Add, enable, disable and delete tables. |

Rule of thumb: keep `page.tsx` files as **server components** and put `"use client"` only on components that use state, effects or hooks.

### 4.2 `src/components/`: UI pieces

- **`providers.tsx`** (`"use client"`): wraps the app in the TanStack Query client, the theme provider and the toast container.
- **`ui/`**: shadcn/ui primitives (Button, Input, Select, Dialog, Tabs, Table, Badge, Sonner). Add with `npx shadcn@latest add <name>`. Edit them freely, they belong to us.
- **`booking/`**: the guest flow.
  - `TimeRangePicker.tsx`: date plus From and Until selects, with quick picks (Lunch, Afternoon, Dinner). Minimum booking is 1 hour.
  - `TableCard.tsx`: one table with a clear green **Available** or red **Unavailable** badge. Seats are secondary, small text.
  - `TableGrid.tsx`: lists the cards, shows "X of Y free", and handles selection.
  - `BookingForm.tsx`: guest details, validation, and submit.
- **`admin/`**: the dashboard.
  - `StatCard.tsx`: one number with a label.
  - `ReservationsTable.tsx`: search plus a scrollable table.
  - `TableManager.tsx`: add form plus the list with toggle and delete.

### 4.3 `src/lib/`: shared logic (no React here)

- **`api.ts`**: the only place that calls `fetch`. It reads `NEXT_PUBLIC_API_URL`, sends `credentials: "include"` (the session is a cookie), parses JSON, and throws a typed error for non-2xx responses. Never call `fetch` directly in components.
- **`schemas/`**: zod schemas. `reservation.ts` (names, phone `^\+?[0-9]{7,15}$`, date `YYYY-MM-DD`, times `HH:mm`, end after start), `table.ts`, `auth.ts`. Keep them in sync with the backend DTOs.
- **`time.ts`**: all time logic in one place: 30-minute slot generator, 12-hour display (`3:00 PM`), the overlap check, and the 1-hour minimum. Do not duplicate this elsewhere.
- **`utils.ts`**: small helpers, including shadcn's `cn()`.

### 4.4 `src/hooks/`: data access

Components never talk to the API directly. They use these hooks, built on TanStack Query.

| Hook | Does |
|---|---|
| `use-tables.ts` | Loads tables and their availability for a date and time range. |
| `use-create-reservation.ts` | Creates a reservation, then refreshes the tables. |
| `use-admin-reservations.ts` | Loads all reservations for admins. |
| `use-admin-tables.ts` | Loads tables for admins, plus add, toggle and delete mutations. |
| `use-admin-session.ts` | `GET /auth/me`, sign-in and sign-out. Used by the dashboard layout and the login page. |

### 4.5 `src/types/`: API shapes

`table.ts`, `reservation.ts`, `admin.ts` describe what the **API returns**. Form types come from zod with `z.infer<typeof schema>`, so the two never drift.

### 4.6 `src/middleware.ts`: fast redirects

Runs on `/admin/:path*` and skips `/admin/login`. It only checks that a session cookie exists and redirects to the login page if not. It cannot prove the session is valid, so the dashboard layout also calls `/auth/me`. Both layers are needed.

## 5. How data flows

```
Component → hook (TanStack Query) → lib/api.ts → NestJS backend
                                          ↑
                          zod schemas validate forms before sending
```

Guest booking, step by step:

1. `TimeRangePicker` updates the date, from and until values.
2. `use-tables` fetches availability for that range, and `TableGrid` shows Available or Unavailable.
3. The guest picks an available table and fills `BookingForm` (zod validates).
4. `use-create-reservation` posts the booking, then redirects to `/confirmation?...`.

## 6. Backend endpoints we use

| Method and route | Used for |
|---|---|
| `GET /tables` | Tables list (we will add date and time filtering for availability) |
| `POST /tables` | Admin: create a table |
| `POST /reservations` | Create a reservation |
| `POST /auth/sign-in` | Admin sign in (sets the session cookie) |
| `GET /auth/me` | Who is signed in |
| `GET /admin/dashboard` | Admin overview data |

**Backend rules the frontend relies on:**

- Reservations have `start_time` and `end_time`. Overlapping ranges on the same table are rejected (`409`); back-to-back bookings are allowed.
- `GET /tables/availability?date=&start_time=&end_time=` returns `available` and `booked_ranges` per table. The booking form asks again right before saving, and the server checks once more when saving.
- `POST /auth/sign-in` is limited to 5 attempts per 10 minutes. The sixth gets `429` with a `Retry-After` header, and the login form shows a countdown.

## 7. Design rules

- **Tokens:** colours live as CSS variables in `globals.css` (light and `.dark`). Use Tailwind classes that read them. No hard-coded hex values in components.
- **Type:** serif for headings, system font for body text.
- **Status:** always a badge with a text label (Available, Unavailable). Never use colour alone.
- **Shape and size:** rounded corners 12–16px, minimum tap target 40px, one primary action per screen.
- **States:** every list and form needs a loading skeleton, an empty state and a clear inline error.
- **Accessibility:** label every input, keep visible focus rings, add `aria-label`s to icon buttons, test with the keyboard.

## 8. Conventions

- TypeScript strict. No `any` unless commented why.
- One file naming style across the repo (pick `kebab-case` or `PascalCase` for components and stick to it).
- `"use client"` only where needed.
- Never `fetch` in a component, use a hook.
- Never put secrets in `NEXT_PUBLIC_*` variables. They are visible to everyone.
- Never trust the client: validation here is for user experience, the backend is the real gatekeeper.

## 9. Adding a feature: checklist

1. Add or update the **type** in `types/`.
2. Add or update the **zod schema** in `lib/schemas/` if a form is involved.
3. Add an **api call** in `lib/api.ts` and a **hook** in `hooks/`.
4. Build the **component** in `components/booking/` or `components/admin/`.
5. Use it in the right **page**, with loading, empty and error states.
6. Test on mobile width, in dark mode, and by keyboard.
7. Open a pull request with a screenshot.

## 10. Git workflow

- Branch from `main` as `feature/<short-name>`.
- Small commits with clear messages (`feat: add TimeRangePicker`).
- Pull the latest `main` before opening a pull request, and resolve conflicts locally.
- Never commit `.env.local` or `node_modules`.

## 11. Troubleshooting

| Problem | Likely cause |
|---|---|
| CORS error in the browser | Backend `CORS_ORIGINS` does not exactly match this app's URL, including the port |
| Logged in but `/auth/me` returns 401 | Cookie not sent: check `credentials: "include"` and the cookie settings, or use the `/api` rewrite in `next.config.ts` |
| Admin pages redirect in a loop | Middleware matcher is not skipping `/admin/login` |
| Hook runs on the server and crashes | Missing `"use client"` on the component |
| Form accepts a value the backend rejects | The zod schema is out of sync with the DTO |
