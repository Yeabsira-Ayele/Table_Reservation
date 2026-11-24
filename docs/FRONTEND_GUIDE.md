# Frontend Guide

This Next.js App Router application provides the guest reservation flow and the restaurant's administration UI. The NestJS backend is the source of truth for room geometry, catalog definitions, availability, bookings, settings, and public content.

## Setup

```bash
npm install
Copy-Item .env.example .env.local
# Set NEXT_PUBLIC_API_URL to the backend origin in .env.local.
npm run dev
```

The backend must allow the frontend origin through CORS and accept its session cookie. Do not put credentials in `NEXT_PUBLIC_*` variables.

## Routes

| Route | Purpose |
|---|---|
| `/` | Public restaurant page: profile, room, opening hours, menu, chefs, testimonials, and contact links |
| `/book` | Guest booking using published bookable units and current availability |
| `/confirmation` | Booking result and booked-unit details |
| `/admin/login` | Staff sign-in |
| `/admin` | Dashboard |
| `/admin/reservations` | Filtered, paginated booking groups and allowed status transitions |
| `/admin/customers` | Customer list and client-side search |
| `/admin/floor-plan` | Shared 2D/3D room editor |
| `/admin/availability` | Bookable-item list and live availability controls |
| `/admin/opening-hours` | Opening-hours editor |
| `/admin/menu` | Food categories and items |
| `/admin/chefs` | Chef profiles |
| `/admin/testimonials` | Guest testimonials |
| `/admin/profile` | Restaurant profile and uploads |
| `/admin/settings` | Group limits and booking protection |

## Data flow and ownership

- `src/lib/api.ts` is the only module that calls `fetch`. It attaches cookies, uses `NEXT_PUBLIC_API_URL`, and converts non-success responses to `ApiError`.
- Typed API modules in `src/lib/*Api.ts` own endpoint paths and request/response shapes. `contentApi.ts` caches public reads on the server for 60 seconds with tags; successful admin writes ask the frontend to expire the matching tag. Set the same server-only `PUBLIC_CACHE_REVALIDATION_SECRET` in the frontend and backend, and configure the backend's `NEXT_CACHE_REVALIDATION_URL` to this frontend's `/api/internal/revalidate-public-content` endpoint. Writes made directly to the database bypass this invalidation and rely on the 60-second expiration.
- Admin routes live in `src/app/admin/(dashboard)`. The responsive navigation links to all admin features; the server decides whether an account is permitted to perform a write.
- The `RoomEditorProvider` mounts one `useRoomEditor` store for the floor plan. `LayoutEditor` switches between plan and 3D views of the same `{ room, items }` draft. Catalog types, dimensions, variants, and child templates come from `GET /catalog`.
- Availability is not part of the layout draft. It changes immediately through `PATCH /admin/items/:id/availability`.
- `src/three/models` renders catalog `modelBuilder` values; the published-layout renderer handles the procedural waiter directly, so waiter rendering does not depend on the catalog response. Room surfaces are generated from the room document.
- Guest booking uses the shared `CatalogProvider`, `UnifiedLayoutViewer`, `useLiveLayout`, API client, and item/time normalizers. The renderer uses the published room and flat item list; child positions remain local to their parent. A null room means booking has not been set up.
- Guest time strings are displayed as the backend returned them. Do not convert them between time zones. Restaurant-local “today” uses UTC+3. API date/time normalization is in `src/lib/apiDateTime.ts`.

## Guest booking flow

1. `/book` loads public opening hours. The shared viewer loads the published scene (`/scene`, with `/layout` as an alias) and catalog. A null room is shown as “Booking isn't set up yet.”
2. The guest chooses “Just me” or “A group”, a future date, and a 30-minute start/end range. Closed weekdays are disabled; the end cannot exceed closing time. When the backend has no opening-hours rows, the UI offers future half-hour slots and leaves hour validation to the backend.
3. Availability refreshes when date, start/end time, booking mode, or (in solo mode) party size changes. The request is `GET /tables/availability?date=YYYY-MM-DD&start_time=HH:mm&end_time=HH:mm`. Only solo mode adds `party_size`, and only for 1–20; group mode never sends it. The list and scene use the returned `state`, and group seats are presented under their parent.
4. Only `SEATING` and `SEAT` items can be selected. Solo permits one unit. Groups permit 1–10 units (tables, sofas, and individual bar/open-kitchen seats, in any combination). Capacity is the sum of chair counts; each `SEAT` contributes one. The client caps party size at 30 and enforces the selected capacity.
5. Before submit, availability is fetched again. The frontend sends one all-or-nothing `POST /reservations` with `item_ids`, `mode`, guest details, party size, date, and start/end times. It does not send `table_id`. A 409 removes only the reported conflicting selections, keeps the other choices, and refreshes availability; if the conflict id list is empty, the guest keeps every selection and is asked to review states and confirm again.
6. The complete successful response is kept in short-lived `sessionStorage` and shown on `/confirmation`; the page does not call a public booking lookup endpoint. It displays the response booking id (and `confirmationCode` if one is ever returned), guest name, date/time, party size, and booked units.

## Main endpoint groups

| Area | Endpoints |
|---|---|
| Auth | `/auth/sign-in`, `/auth/sign-out`, `/auth/me` |
| Public scene and catalog | `/scene` (`/layout` alias), `/catalog` |
| Layout editing | `/admin/layout/draft`, `/admin/layout/publish` |
| Availability | `/tables/availability`, `/admin/items`, `/admin/items/:id/availability` |
| Reservations | `POST /reservations`, `/admin/reservations`, `/admin/reservations/:id/status` |
| Public booking schedule | `/opening-hours` |
| Settings | `/admin/settings` |
| Public content | `/restaurant-profile`, `/opening-hours`, `/food-categories`, `/food-items`, `/chefs`, `/testimonials` |
| Admin content | `/admin/opening-hours`, `/admin/food-categories`, `/admin/food-items`, `/admin/chefs`, `/admin/testimonials`, `/admin/restaurant-profile`, `/admin/uploads/images` |

## Important backend behavior

- `/layout` returns `{ room, items }` without a version, and `room` can be `null`. The editor gets the version from `/admin/layout/draft`.
- Saving a draft can return server-generated children. Use the response as the next editor state.
- Publishing sends the complete layout. Omitted items and their descendants are removed; publish only after local validation. A publish can return `warnings[]` or `blockingBookings[]`.
- Availability includes `SEATING` and `SEAT` items, with `state` values `available`, `reserved`, `occupied`, `too_small`, or `unavailable`. A parent's unavailable status blocks its seats. `COMPOUND_SEATING`, `DECOR`, and room structure are never bookable.
- Reservation lists represent booking groups and include `items[].item`; pagination uses `skip` and `take`.
- Public reservations require `first_name`, `last_name`, `phone_number`, `item_ids`, `party_size`, `reservation_date`, `start_time`, `end_time`, and `mode` (`SOLO` or `GROUP`). Email and special requests are optional. `MAX_ITEMS = 10` and `MAX_GUESTS = 30` are the public client caps; there is no public endpoint for admin-configured group limits, so display server validation messages as returned.
- A `400` displays the backend `message` verbatim (arrays are joined). On `404`, explain that a selected unit is no longer bookable. On `409`, use `conflictingItemIds` to identify units and preserve other selections; an empty list is a valid fallback and must not clear selections. `429` and `503` use friendly retry guidance.
- Request dates are `YYYY-MM-DD`; times are `HH:mm`. Responses may use ISO strings: use only the date part and read the `HH:mm` portion of a time as written. Never shift times through the browser's timezone.
- `/auth/me` has no role field. Show the feature links and surface backend permission errors.
- The backend has no public booking-limit endpoint or contact-form endpoint. The app relies on server validation for group limits and links to the profile's phone, email, address, and map coordinates.

## Validation

```bash
npx tsc --noEmit
npm test
npm run lint
npm run build
```

Vitest covers API date/time normalization, editor operations and history, booking validation and time rules, availability query construction and states, booking conflict handling, layout normalization, API errors, and reservation status transitions.

## Adding a furniture type

1. Add the type definition to the backend catalog, including its `typeKey`, category, dimensions, chair limits, variants, child template, and `modelBuilder` key as applicable. The catalog is the source of truth; do not duplicate presets or dimensions in the frontend.
2. Add one model builder for that `modelBuilder` key to the frontend registry in `src/three/models/index.ts` (or reuse the shared catalog builder when its shape/category is already supported).
3. Verify that the published scene item and its generated children render through the shared renderer and that only `SEATING`/`SEAT` categories are selectable for guest booking.

The `waiter` is a procedural `DECOR` item rendered by the shared layout scene. Its `props` configure stand, wander, or ordered patrol behavior; it is deliberately excluded from booking categories, and the API allows only one active waitress.
