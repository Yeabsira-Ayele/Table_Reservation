# Restaurant Reservation Backend: API Contract

Contract for the frontend, based on the backend source as uploaded (NestJS + Prisma + PostgreSQL).
Sections marked **Planned** are not in the code yet; do not build against them until they ship.

## 1. Conventions

**Base URL**: `http://localhost:3001` in development. No global prefix, no versioning.

**Auth**: cookie session. Sign in once; the browser keeps the session cookie.
- Every request to a protected route must send cookies: `fetch(url, { credentials: 'include' })`.
- The frontend origin must be listed in the backend `CORS_ORIGINS`. Cross-site setups need `COOKIE_SAMESITE=none` and HTTPS.
- Routes marked **Public** need no login. Everything else needs a signed-in admin (`401` otherwise).
- Writes to the floor plan and website content also need role `owner` or `admin` (`403` for `staff`).

**Formats**
- JSON in and out, except image upload (`multipart/form-data`).
- Dates: `YYYY-MM-DD`. Times: `HH:mm`, 24-hour, in the restaurant's local time (UTC+3).
- Database `date` and `time` fields come back as ISO strings. A time such as `19:00` is returned as `"1970-01-01T19:00:00.000Z"`. **Read the `HH:mm` part as written; do not convert time zones.** A date is returned as `"2026-12-01T00:00:00.000Z"`; use only the date part.
- Ids: items, bookings and customers use UUID strings. Chefs, testimonials, food and categories use integers.
- Prices are sent as numbers and returned as strings with 2 decimals (`"12.50"`).
- Weekdays: `0` = Sunday to `6` = Saturday.

**Validation**: unknown fields are rejected (`whitelist` and `forbidNonWhitelisted`). Extra properties in a body cause `400`.

**Errors** (standard Nest shape):

```json
{ "statusCode": 400, "message": "end_time must be after start_time", "error": "Bad Request" }
```

`message` is a string, or an array of strings for body validation errors. Layout errors add a `problems` array:

```json
{ "statusCode": 400, "message": "Items do not match the catalog", "problems": ["Item 2: width must be between 0.5 and 5 for bistro"] }
```

| Code | Meaning |
|---|---|
| 400 | Invalid input or business rule |
| 401 | Not signed in |
| 403 | Signed in but not allowed (role or inactive account) |
| 404 | Not found |
| 409 | Conflict (double booking, layout changed by someone else, category not empty) |
| 413 | Upload too large |
| 429 | Too many logins; read the `Retry-After` header |
| 503 | Cloudinary not configured, or database unavailable |

---

## 2. Auth

### POST `/auth/sign-in` (Public)
Rate limited per IP and per email (default 5 attempts per 10 minutes).

Request:
```json
{ "email": "admin@example.com", "password": "secret" }
```
Response `200`:
```json
{ "admin": { "id": "1", "name": "Sara", "email": "admin@example.com" }, "mfaRequired": false }
```
Errors: `400` bad email format, `401` `Invalid email or password`, `429` with `Retry-After` (seconds).

### POST `/auth/sign-out`
Response `200`: `{ "success": true }`

### GET `/auth/me`
Response `200`: `{ "id": "1", "name": "Sara", "email": "admin@example.com" }`.
The response has no role field. If the UI needs to hide owner/admin-only actions, the backend should add `role` here (**Planned**).

### GET `/health` (Public)
`200 { "status": "ok" }`, or `503 { "status": "database unavailable" }`.

---

## 3. Guest endpoints (Public)

### GET `/catalog`
Array of item type definitions used to render the floor plan and validate items.

```ts
{
  typeKey: string;            // "bar", "bar-seat", "horn-chair", ...
  label: string;
  category: 'SEATING' | 'COMPOUND_SEATING' | 'SEAT' | 'DECOR';
  shape?: 'rect' | 'round';
  defaultSize: { width: number; depth: number; height: number };
  minSize: { width: number; depth: number; height: number };
  maxSize: { width: number; depth: number; height: number };
  defaultChairs?: number; minChairs?: number; maxChairs?: number;
  wallMounted?: boolean;
  variants?: { key: string; label: string; swatch?: string }[];
  childTemplate?: { typeKey: string; count?: number; countFrom?: 'chairCount';
                    placement: 'line-front' | 'fixed-offset'; offset?: { posX: number; posZ: number } }[];
  defaultProps?: Record<string, unknown>;
  modelBuilder: string;       // key for the 3D model registry
}
```

### GET `/scene`
The published floor plan: the room plus every non-retired item (flat list; children reference `parentId`).

```json
{
  "room": { "id": "main", "floorWidth": 20, "floorDepth": 23, "floorFinish": "wood",
            "wallHeight": 3, "wallThickness": 0.2, "wallFinish": null, "wallsHidden": false,
            "updatedAt": "..." },
  "items": [ /* Item, see below */ ]
}
```
`room` can be `null` before the first publish. `status` is present on bookable items (`SEATING`, `SEAT`) and the `waiter` decor item so the scene can hide an unavailable waitress.

**Item**
```ts
{
  id: string; typeKey: string; category: 'SEATING'|'COMPOUND_SEATING'|'SEAT'|'DECOR';
  name: string; parentId: string | null;
  posX: number; posZ: number; elevation: number; rotation: number;   // children: LOCAL to the parent
  width: number; depth: number; height: number;
  variant: string | null; color: string | null; props: unknown | null;
  chairCount: number | null; shape: string | null;
  status?: 'AVAILABLE' | 'UNAVAILABLE';
  zoneId: string | null; retiredAt: null; createdAt: string; updatedAt: string;
}
```
Rotation is an integer. World position of a child = parent transform plus the child's local transform.

### GET `/tables/availability`
Query: `date` (YYYY-MM-DD), `start_time` (HH:mm), `end_time` (HH:mm), optional `party_size` (1-20).
Returns one entry per table for that slot. **Currently only `SEATING` items are returned** (bar seats are not yet included, see Planned).

```json
[
  {
    "id": "uuid", "typeKey": "table-4", "category": "SEATING", "name": "Table 1",
    "posX": 0, "posZ": 0, "elevation": 0, "rotation": 0,
    "width": 1.2, "depth": 0.8, "height": 0.75,
    "chairCount": 4, "shape": "rect", "status": "AVAILABLE", "variant": null, "color": null,
    "booked_ranges": [ { "start": "18:00", "end": "19:30" } ],
    "state": "available",
    "available": true
  }
]
```
`state` is one of `available`, `reserved`, `occupied` (a clashing booking is already seated), `too_small` (only when `party_size` is sent), `unavailable` (admin turned it off). Use `available` to enable selection.

### POST `/reservations`
Creates one booking for one or many tables, all or nothing.

Request:
```json
{
  "first_name": "Sara",
  "last_name": "Bekele",
  "phone_number": "+251911234567",
  "email": "sara@example.com",
  "item_ids": ["uuid-1", "uuid-2"],
  "party_size": 6,
  "reservation_date": "2026-12-01",
  "start_time": "19:00",
  "end_time": "21:00",
  "special_requests": "Window seat please"
}
```
| Field | Rule |
|---|---|
| `first_name`, `last_name` | 1-50 characters |
| `phone_number` | 7-15 digits, optional leading `+`. **Required.** |
| `email` | optional, valid email, max 100 |
| `item_ids` | 1-10 unique UUIDs of bookable items (`SEATING` or `SEAT`) |
| `party_size` | integer 1-30, must not exceed the combined chair count of the selected items (a bar seat counts as 1) |
| `reservation_date` | `YYYY-MM-DD`, not a blackout date |
| `start_time`, `end_time` | `HH:mm`, end after start, start in the future, start inside opening hours |
| `special_requests` | optional, max 500 |

`mode` is derived by the server: one item gives `SOLO`, more than one gives `GROUP`.

Response `201`:
```json
{
  "id": "uuid", "mode": "GROUP",
  "guestName": "Sara Bekele", "guestPhone": "+251911234567", "guestEmail": "sara@example.com",
  "partySize": 6, "date": "2026-12-01T00:00:00.000Z",
  "startTime": "1970-01-01T19:00:00.000Z", "endTime": "1970-01-01T21:00:00.000Z",
  "status": "confirmed", "createdAt": "...", "specialRequests": "Window seat please",
  "items": [ { "item": { "id": "uuid-1", "name": "Table 1", "chairCount": 4 } } ]
}
```
There is no `confirmationCode` yet. Show the booking `id` as the reference.

Errors: `400` (invalid input, party too large, unavailable item, closed or blackout date, outside opening hours, past time), `404` (an item was not found or is not bookable), `409` (`One or more selected items are already reserved for part of that time range`). The 409 does not yet say which item clashed.

### Website content (Public, read-only)

| Endpoint | Returns |
|---|---|
| `GET /food-categories` | `[{ category_id, name }]` (only categories with an available item) |
| `GET /food-items` | `[{ food_id, name, description, photo_url, price: "12.50", sort_order, category: { category_id, name } }]` |
| `GET /restaurant-profile` | `{ name, description, logo_url, photo_url, address, phone, email, latitude, longitude }` or `404` until saved |
| `GET /opening-hours` | `[{ day_of_week, is_closed, open_time: "HH:mm", close_time: "HH:mm" }]` |
| `GET /chefs` | `[{ chef_id, name, title, photo_url, description, sort_order }]` (active only) |
| `GET /testimonials` | `[{ testimonial_id, customer_name, description, photo_url, sort_order }]` (published only) |

`close_time` is the **last seating time** (inclusive). Lists are not paginated and are sorted by `sort_order`.

---

## 4. Admin: reservations and dashboard (login required)

### GET `/admin/dashboard`
```json
{ "message": "Dashboard retrieved successfully",
  "data": { "totalCustomers": 0, "totalItems": 0, "availableItems": 0, "unavailableItems": 0,
            "totalBookings": 0, "totalAdmins": 0, "todayBookings": 0,
            "bookingsByStatus": { "pending": 0, "confirmed": 0, "seated": 0, "completed": 0, "cancelled": 0, "no_show": 0 } } }
```
Item counts currently include only `SEATING` items.

### GET `/admin/reservations`
All bookings, newest first, no filters or pagination yet.

```ts
{
  id: string; mode: 'SOLO'|'GROUP';
  guestName: string; guestPhone: string | null; guestEmail: string | null;
  partySize: number; date: string; startTime: string; endTime: string;
  specialRequests: string | null;
  status: 'pending'|'confirmed'|'seated'|'completed'|'cancelled'|'no_show';
  createdAt: string;
  items: { id: string; groupId: string; itemId: string; date: string; startTime: string; endTime: string;
           item: Item }[];
}[]
```

### PATCH `/admin/reservations/:id/status`
Request: `{ "status": "seated" }`. Response `200`: the updated booking, as above. Errors: `403` inactive admin, `404`.
There are no transition rules yet, so any status can be set from any status. The UI should only offer sensible next steps (pending to confirmed/cancelled, confirmed to seated/cancelled/no_show, seated to completed).

### GET `/admin/customers`
One entry per distinct phone number, taken from the latest booking:
`[{ guestName, guestPhone, guestEmail, createdAt }]`.

### GET `/admin/items`
Non-retired items with `children` and `_count.bookingItems`, ordered by category then name.

### GET `/reservations` and GET `/reservations/:id`
Login required (not public). They return the same data as the admin list. Prefer the `/admin/...` routes in the UI.

### GET `/tables` and GET `/tables/:id`
Login required. Prefer `/scene` and `/tables/availability`.

---

## 5. Admin: floor plan (owner/admin only)

Flow: load the published layout and any draft, edit locally, save the draft, then publish.

### GET `/admin/layout/draft`
```json
{
  "version": "a1b2c3d4e5f60718",
  "draft": { "base_version": "a1b2c3d4e5f60718", "data": { "room": {}, "items": [] }, "updated_at": "..." },
  "published": { "room": { }, "items": [ ] }
}
```
`draft` is `null` when nothing is saved. `version` is the hash of the published layout (`"0"` before the first publish). Send it back as `base_version`. `published.items` omits `status` for non-bookable items except the `waiter`, whose status controls whether it is rendered.

### PUT `/admin/layout/draft`
Saves the admin's own draft. It never changes the live layout.

Request:
```json
{ "base_version": "a1b2c3d4e5f60718",
  "room": { "floorWidth": 20, "floorDepth": 23, "floorFinish": "wood", "wallHeight": 3, "wallThickness": 0.2, "wallFinish": null, "wallsHidden": false },
  "items": [ { "id": "uuid", "typeKey": "bar", "category": "COMPOUND_SEATING", "name": "Main bar",
               "parentId": null, "posX": 0, "posZ": 0, "elevation": 0, "rotation": 0,
               "width": 4, "depth": 0.8, "height": 1.1, "chairCount": 4, "variant": null, "color": null } ] }
```
Response `200`: `{ base_version, data: { room, items }, updated_at }`. The server generates children (bar seats, kitchen door) when a parent has none, so the returned `items` can be longer than the request.

Rules: at most 400 items; ids must be UUIDs (omit `id` to have the server generate one); every `typeKey` must exist in the catalog; size, chair count and variant must respect the catalog limits; bookable items need a unique, non-empty `name`; `status` is allowed only on `SEATING` and `SEAT`; `SEAT` items must have a parent bar or open kitchen. At most one active `waiter` item is allowed. A waitress uses `category: "DECOR"`, `typeKey: "waiter"`, and `props: { behavior: "stand" | "wander" | "patrol", speed, wanderRadius, route: [{ x, z, pause }] }`; patrol route coordinates are absolute room coordinates and pauses are in seconds. Failures return `400` with `problems[]`.

### DELETE `/admin/layout/draft`
`200 { "deleted": true }`.

### POST `/admin/layout/publish`
Body is the same as the draft save. Applies everything in one transaction. New items are created, changed items updated, and removed items deleted, or retired if they have booking history. Item ids stay stable.

Response `200`:
```json
{ "changed": true, "version": "newhash", "room": { }, "items": [ ],
  "summary": { "added": ["uuid"], "retired": ["uuid"], "deleted": ["uuid"] } }
```
If nothing changed: `{ "changed": false, "version": "...", "room": { }, "items": [ ] }`.

Errors: `409 The layout was changed by someone else. Reload and retry.` (reload with GET draft), `400` with `problems[]`, `403` for staff.

### GET `/admin/scene`, GET `/admin/catalog`
Same payloads as `/scene` and `/catalog`.

---

## 6. Admin: website content (read: any admin; write: owner/admin)

On PATCH and PUT, an omitted field is left unchanged and `null` clears an optional field.

### Image upload
`POST /admin/uploads/images`, `multipart/form-data`: `file` (JPEG, PNG or WebP, max 5 MB), `folder` (`food` | `chefs` | `profile` | `testimonials`).
Response `201`: `{ "url": "https://res.cloudinary.com/...", "public_id": "restaurant/food/abc", "width": 800, "height": 600, "format": "jpg", "bytes": 120000 }`.
Send `url` as `photo_url` or `logo_url` on the record. Errors: `400`, `403`, `413`, `503`.

### Endpoints

| Method and path | Body | Notes |
|---|---|---|
| `GET /admin/food-categories` | | includes `_count.items` |
| `POST /admin/food-categories` | `{ name }` (max 50) | name unique, case-insensitive |
| `PATCH /admin/food-categories/:id` | `{ name? }` | |
| `DELETE /admin/food-categories/:id` | | `409` while it still has items |
| `GET /admin/food-items` | | |
| `POST /admin/food-items` | `{ category_id, name (max 100), description? (max 2000), photo_url?, price, is_available?, sort_order? }` | |
| `PATCH /admin/food-items/:id` | any of the above | |
| `PATCH /admin/food-items/:id/availability` | `{ is_available }` | |
| `DELETE /admin/food-items/:id` | | |
| `GET /admin/restaurant-profile` | | before the first save returns an empty template with `configured: false` |
| `PUT /admin/restaurant-profile` | `{ name (required, max 100), description? (max 4000), logo_url?, photo_url?, address? (max 255), phone?, email?, latitude?, longitude? }` | latitude and longitude set together |
| `GET /admin/opening-hours` | | |
| `PUT /admin/opening-hours` | `{ days: [7 x { day_of_week, is_closed, open_time?, close_time? }] }` | exactly 7 unique days; open days need `open_time < close_time` |
| `GET /admin/chefs` | | |
| `POST /admin/chefs` | `{ name (max 100), title? (max 100), photo_url?, description? (max 2000), is_active?, sort_order? }` | |
| `PATCH /admin/chefs/:id` | any of the above | |
| `PATCH /admin/chefs/:id/status` | `{ is_active }` | |
| `DELETE /admin/chefs/:id` | | |
| `GET /admin/testimonials` | | |
| `POST /admin/testimonials` | `{ customer_name (max 100), description (max 2000), photo_url?, is_published?, sort_order? }` | unpublished by default |
| `PATCH /admin/testimonials/:id` | any of the above | |
| `PATCH /admin/testimonials/:id/publish` | `{ is_published }` | |
| `DELETE /admin/testimonials/:id` | | |

`photo_url` and `logo_url` must be `https` URLs, max 500 characters. `sort_order` is an integer from 0 to 1,000,000. `:id` is an integer; a non-integer returns `400`.

---

## 7. Hotel

### Public endpoints

Public Hotel endpoints do not require a customer account:

| Method and path | Contract |
|---|---|
| `GET /hotel/room-types?amenityIds=id,id` | Lists publicly bookable room types with a cover image, capacity, active amenities and nightly rate. |
| `GET /hotel/room-types/:id` | Returns public room-type details and images ordered by `sortOrder`. |
| `POST /hotel/availability` | `{ checkIn, checkOut, adults, children?, amenityIds? }`; returns room types with `basePrice`, `totalPrice`, `availableCount` and amenities. Results include types where the selected guest count may require multiple rooms. |
| `POST /hotel/bookings` | `{ roomTypeId, roomCount?, checkInDate, checkOutDate, adults, children?, customer: { name, phone, email? }, specialRequests? }`; `roomCount` defaults to 1 and is limited to 1–5. Creates one pending reservation containing the requested number of rooms and calculates the total server-side. Returns the booking reference, room count, saved nightly rates, and total. |
| `POST /hotel/bookings/lookup` | `{ bookingReference, phone }`; returns a public-safe booking summary, room-type names and nightly rates (never room numbers), and a server-derived `canCancel` flag. Unknown references and phone mismatches return the same not-found response. |
| `POST /hotel/bookings/cancel` | `{ bookingReference, phone }`; pending bookings can be cancelled at any time and confirmed bookings more than 48 hours before check-in. Returns the updated public-safe summary. |

Search and booking are date-only; check-out must be after check-in. Public bookings are rechecked transactionally and may fail if rooms are taken before submission.
Public hotel room-type reads use a 60-second tagged server cache and are invalidated after room-type, amenity, and photo updates. Availability reads use `no-store`. The backend must point `NEXT_CACHE_REVALIDATION_URL` at this frontend's `/api/internal/revalidate-public-content` endpoint and share `PUBLIC_CACHE_REVALIDATION_SECRET`; direct database writes bypass this invalidation and rely on the room-type cache expiration.

### Admin endpoints (available in backend source)

All Hotel admin requests use the same cookie session and `credentials: 'include'` behavior as the restaurant admin routes. Dates are hotel calendar dates (`YYYY-MM-DD`); date-only values in responses may be ISO timestamps, so use the first 10 characters. Money is returned as decimal strings and the frontend displays ETB.

### Amenities and room types

| Method and path | Contract |
|---|---|
| `GET /admin/hotel/amenities?includeInactive=true` | Lists amenities; inactive rows are omitted by default. |
| `POST /admin/hotel/amenities` | `{ name, icon? }` |
| `PATCH /admin/hotel/amenities/:id` | `{ name?, icon?, isActive? }` |
| `DELETE /admin/hotel/amenities/:id` | Soft-deactivates the amenity. |
| `GET /admin/hotel/room-types` | Includes cover image, amenities, physical room count and image presence. |
| `GET /admin/hotel/room-types/:id` | Room type details and images ordered by `sortOrder`. |
| `POST /admin/hotel/room-types` | `{ name, description?, maxAdults, maxChildren?, basePrice }` |
| `PATCH /admin/hotel/room-types/:id` | Edits name, description, capacity or base price. |
| `PUT /admin/hotel/room-types/:id/amenities` | `{ amenityIds: string[] }`; replaces the full amenity set. |
| `POST /admin/hotel/room-types/:id/images` | `multipart/form-data` field `file`; JPEG/PNG/WebP, max 5 MB and max 5 images. |
| `DELETE /admin/hotel/room-types/:id/images/:imageId` | Cannot delete the last image. |
| `PATCH /admin/hotel/room-types/:id/images/reorder` | `{ imageIds: string[] }`; first ID becomes the cover. |

Amenity and room-type writes, including image changes and pricing, are restricted to owners/admins. Staff can read amenity and room-type data through the backend, but the admin UI does not expose these management screens or pricing edits to staff. `GET /auth/me` currently omits role, so the UI defaults to the restrictive staff view unless a role is added to that response.

The current `RoomType` schema has no active flag or activation endpoint. Public room-type visibility currently requires at least one image; the admin list reports this as public visibility rather than inventing an active state.

### Rooms and availability

| Method and path | Contract |
|---|---|
| `GET /admin/hotel/rooms` | Optional `status`, `floor`, `roomTypeId`, `skip` (default 0), `take` (default 50, max 100). |
| `GET /admin/hotel/rooms/:id` | Room type/capacity/amenities, upcoming reservations and active blocks. |
| `POST /admin/hotel/rooms` | `{ roomNumber, roomTypeId, floor? }` |
| `PATCH /admin/hotel/rooms/:id` | `{ roomNumber?, roomTypeId?, floor? }` |
| `PATCH /admin/hotel/rooms/:id/status` | `{ status: "AVAILABLE" \| "UNAVAILABLE" \| "MAINTENANCE" }`; conflicts include `conflictingReservations`. |
| `DELETE /admin/hotel/rooms/:id` | Refuses deletion when reservation history exists; the response suggests setting the room unavailable. |
| `GET /admin/hotel/availability?checkIn&checkOut&roomTypeId?` | Lists rooms available for the date range. |
| `GET /admin/hotel/availability/calendar?month=YYYY-MM` | Returns `{ month, dates, rooms }`; room-day states are `reserved`, `blocked`, or `free`. Reserved days include a reservation for linking to its detail page. |
| `POST /admin/hotel/availability/blocks` | `{ roomId, startDate, endDate, reason? }`; block end date is inclusive. |
| `GET /admin/hotel/availability/blocks` | Optional `roomId`, `startDate`, `endDate`. |
| `DELETE /admin/hotel/availability/blocks/:id` | Removes a room block. |
| `GET /admin/hotel/availability/arrivals?date=YYYY-MM-DD` | Confirmed arrivals, including guest, assigned rooms, and guest counts for quick check-in. |
| `GET /admin/hotel/availability/departures?date=YYYY-MM-DD` | Checked-in departures, including guest, assigned rooms, and guest counts for quick check-out. |

Room changes and block writes are restricted to owners/admins. Availability is date-only; check-out must be after check-in.

### Bookings, guests and dashboard

| Method and path | Contract |
|---|---|
| `GET /admin/hotel/bookings` | Optional `search`, `status`, `checkInFrom`, `checkInTo`, `checkOutFrom`, `checkOutTo`, `skip`, `take` (max 100). |
| `GET /admin/hotel/bookings/:id` | Booking, guest, assigned rooms/rates and guests list. |
| `POST /admin/hotel/bookings` | `{ customer: { phone, name, email? }, checkInDate, checkOutDate, adults, children?, roomIds, specialRequests?, status? }`; new status is pending or confirmed. |
| `PATCH /admin/hotel/bookings/:id` | Edits dates, party size, rooms or special requests; cancelled/checked-out stays cannot have dates/rooms edited. |
| `PATCH /admin/hotel/bookings/:id/status` | `{ status }`; statuses: `pending`, `confirmed`, `checked_in`, `checked_out`, `cancelled`, `no_show`. |
| `POST /admin/hotel/bookings/:id/confirm`, `/cancel`, `/check-in`, `/check-out` | Executes the matching status action. |
| `PUT /admin/hotel/bookings/:id/guests` | `{ guests: [{ guestId, isLeadGuest }] }`. |
| `GET /admin/hotel/guests` | Optional `search`, `skip`, `take` (max 100). |
| `GET /admin/hotel/guests/:id` | Guest details and hotel reservation history only. Passport is masked for staff. |
| `PATCH /admin/hotel/guests/:id` | `{ name?, phone?, email? }`. |
| `PUT /admin/hotel/guests/:id/details` | `{ nationality?, dateOfBirth?, passportNumber?, address? }`. |
| `GET /admin/hotel/dashboard?days=30` | Room and reservation counts, today’s arrivals/departures, top room types and daily trend. `days` is 1–365. |

Hotel booking and guest data uses the hotel endpoints only; it is separate from restaurant reservations and customers.

## 8. Planned (not in the backend yet)

Do not call these until the backend ships them.

| Area | Planned |
|---|---|
| Availability toggle | `PATCH /admin/items/:id/availability` `{ status }`. Today availability changes only through draft and publish. |
| Settings | `GET/PUT /admin/settings` for `maxItemsPerGroup`, `maxGuestsPerGroup`, `bookingProtectionEnabled` |
| Availability | Include `SEAT` items; a parent `UNAVAILABLE` blocks its seats |
| Booking conflict | `409` body with `conflictingItemIds` |
| Booking request | Optional `mode` field validated against item count |
| Publish | Geometry validation (outside floor, overlap, floor shrink), `warnings[]`, booking protection with a `BlockingBooking` list |
| Admin reservations | Filters (`date`, `status`) and pagination (`skip`, `take`), status transition rules |
| Customers | `Customer` records, `confirmationCode` on bookings, guest `lookup` and `cancel` endpoints |
| Blackout dates | Admin create, list and delete |
| Admin accounts | Create, deactivate, change role |
| Auth | `role` in `GET /auth/me` |
| Public layout alias | `GET /layout` (use `GET /scene` for now) |

## 9. Frontend tips

- Always send `credentials: 'include'` on every request, including sign-in.
- Show a 429 from sign-in with the `Retry-After` countdown.
- Treat `409` on publish as "reload and retry", not as a generic error. Show `problems[]` item by item for `400`.
- Re-fetch `/tables/availability` after a `409` on booking, and before confirming.
- Never convert the time strings between time zones; show the `HH:mm` part as is.
