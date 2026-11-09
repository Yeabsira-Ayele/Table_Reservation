UPDATE "booking_groups"
SET "guest_phone" = BTRIM("guest_phone")
WHERE "guest_phone" <> BTRIM("guest_phone");

WITH "ranked_bookings" AS (
  SELECT
    "guest_phone",
    "guest_name",
    "guest_email",
    "created_at",
    ROW_NUMBER() OVER (
      PARTITION BY "guest_phone"
      ORDER BY "created_at" DESC, "id" DESC
    ) AS "rank",
    MIN("created_at") OVER (PARTITION BY "guest_phone") AS "first_booking_at"
  FROM "booking_groups"
  WHERE "guest_phone" <> ''
)
INSERT INTO "customers" ("id", "name", "phone", "email", "created_at", "updated_at")
SELECT
  gen_random_uuid(),
  "guest_name",
  "guest_phone",
  "guest_email",
  "first_booking_at",
  CURRENT_TIMESTAMP
FROM "ranked_bookings"
WHERE "rank" = 1
ON CONFLICT ("phone") DO NOTHING;

UPDATE "booking_groups" AS "booking"
SET "customer_id" = "customer"."id"
FROM "customers" AS "customer"
WHERE "booking"."customer_id" IS NULL
  AND "booking"."guest_phone" = "customer"."phone";
