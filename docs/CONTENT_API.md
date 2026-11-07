# Website content management API

Database-driven menu, restaurant profile, opening hours, chefs and testimonials, with
Cloudinary image uploads. Code lives in `src/content/`.

## Setup

1. Environment variables (backend only, never in frontend code):

   | Variable | Purpose |
   | --- | --- |
   | `CLOUDINARY_CLOUD_NAME` | Cloudinary account cloud name |
   | `CLOUDINARY_API_KEY` | Cloudinary API key |
   | `CLOUDINARY_API_SECRET` | Cloudinary API secret |

   If they are missing the API still runs; only `POST /admin/uploads/images` answers `503`.
   Add them to `.env` locally and to the Render service (they are declared in `render.yaml`).

2. Database (development only - never against a shared/production database by hand):

   ```bash
   npx prisma migrate status          # check for drift first
   npx prisma migrate dev             # applies 20261028120000_add_website_content
   npx prisma generate
   ```

   Production: `npm run start:render` already runs `prisma migrate deploy`.
   The migration only **creates** five tables; it does not touch existing ones.

## Who can do what

* Every `/admin/*` route needs a signed-in admin (the app's global session guard).
* All **writes** additionally require an active admin whose role is `owner` or `admin`
  (read from the database, never from the request). `staff` can read, not write.
* Public routes are `@Public()`, read-only, and filter hidden rows in the database.

## Uploading an image (admin flow)

```
POST /admin/uploads/images        multipart/form-data
  file   = the image (JPEG, PNG or WebP, max 5 MB)
  folder = food | chefs | profile | testimonials
-> 201 { "url": "https://res.cloudinary.com/...", "public_id": "restaurant/food/abc", "width", "height", "format", "bytes" }
```

Then send `url` as `photo_url` / `logo_url` when creating or updating the record.
Errors: `400` wrong type / not a real image / missing file / bad folder, `401` not signed in,
`403` not owner/admin, `413` over 5 MB, `503` Cloudinary not configured or upload failed.

When a record's photo is replaced, or the record is deleted, the old image is removed from
Cloudinary **after** the database change succeeds - and only if it is one of our own
`restaurant/...` images that no other record still uses.

On PATCH/PUT, `null` clears an optional field and an omitted field is left unchanged. The
admin forms provide a **Remove image** action for optional photos; saving clears the URL,
then removes the old Cloudinary asset only when no other database row references it.

## Admin endpoints

| Method | Path | Notes |
| --- | --- | --- |
| GET/POST | `/admin/food-categories` | body `{ name }` (max 50, unique ignoring case). List includes `_count.items` |
| PATCH/DELETE | `/admin/food-categories/:id` | delete returns `409` while the category still has items |
| GET/POST | `/admin/food-items` | body `{ category_id, name, description?, photo_url?, price, is_available?, sort_order? }` |
| PATCH/DELETE | `/admin/food-items/:id` | partial update |
| PATCH | `/admin/food-items/:id/availability` | `{ is_available }` |
| GET/PUT | `/admin/restaurant-profile` | PUT needs `name`; other fields optional (omitted = unchanged, `null` = clear). `latitude` and `longitude` must be set together. GET before first save returns an empty template with `configured:false` |
| GET/PUT | `/admin/opening-hours` | PUT `{ days: [7 x { day_of_week 0-6 (0=Sunday), is_closed, open_time "HH:mm", close_time "HH:mm" }] }` |
| GET/POST | `/admin/chefs` | `{ name, title?, photo_url?, description?, is_active?, sort_order? }` |
| PATCH/DELETE | `/admin/chefs/:id` | |
| PATCH | `/admin/chefs/:id/status` | `{ is_active }` |
| GET/POST | `/admin/testimonials` | `{ customer_name, description, photo_url?, is_published?, sort_order? }` (unpublished by default) |
| PATCH/DELETE | `/admin/testimonials/:id` | |
| PATCH | `/admin/testimonials/:id/publish` | `{ is_published }` |

`price` is a number on input and a **string with 2 decimals** (`"12.50"`) in responses.

Opening hours: `close_time` is the **last seating time** (inclusive), exactly as the
reservation service treats it; open days need `open_time < close_time`. A closed day may
omit its times (the stored ones are kept). Existing reservations are not changed when hours
change. All writes are recorded in `AUDIT_LOG`.

## Public endpoints (no login)

| Path | Returns |
| --- | --- |
| `GET /food-categories` | `[{ category_id, name }]` - only categories with at least one available item |
| `GET /food-items` | available items: `{ food_id, name, description, photo_url, price, sort_order, category: { category_id, name } }` |
| `GET /restaurant-profile` | `{ name, description, logo_url, photo_url, address, phone, email, latitude, longitude }`; `404` until the admin saves it |
| `GET /opening-hours` | `[{ day_of_week, is_closed, open_time, close_time }]` |
| `GET /chefs` | active chefs only |
| `GET /testimonials` | published testimonials only |

The project has no pagination convention, so the lists are returned in full, ordered by
`sort_order`.
