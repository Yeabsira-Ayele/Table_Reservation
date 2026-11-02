-- This project intentionally resets its development database for the new
-- item-based layout and booking model. Existing reservations are discarded.
DROP TABLE IF EXISTS "LAYOUT_DRAFTS";
DROP TABLE IF EXISTS "SCENE_LAYOUT";
DROP TABLE IF EXISTS "scene_layout";
DROP TABLE IF EXISTS "RESERVATIONS";
DROP TABLE IF EXISTS "CUSTOMERS";
DROP TABLE IF EXISTS "TABLES";
DROP TABLE IF EXISTS "ZONES";

ALTER TABLE "SETTINGS"
  ALTER COLUMN "value" TYPE JSONB USING to_jsonb("value");
ALTER TABLE "AUDIT_LOG"
  ALTER COLUMN "entity_id" TYPE VARCHAR(64) USING "entity_id"::text;
DROP INDEX IF EXISTS "AUDIT_LOG_entity_entity_id_idx";
CREATE INDEX "AUDIT_LOG_entity_entity_id_idx" ON "AUDIT_LOG"("entity", "entity_id");

DROP TYPE IF EXISTS "TableStatus";
DROP TYPE IF EXISTS "TableShape";
DROP TYPE IF EXISTS "TableCategory";
DROP TYPE IF EXISTS "AreaType";
DROP TYPE IF EXISTS "ReservationSource";

CREATE TYPE "ItemCategory" AS ENUM ('SEATING', 'COMPOUND_SEATING', 'SEAT', 'DECOR');
CREATE TYPE "ItemStatus" AS ENUM ('AVAILABLE', 'UNAVAILABLE');
CREATE TYPE "BookingMode" AS ENUM ('SOLO', 'GROUP');

CREATE TABLE "items" (
  "id" UUID NOT NULL,
  "type_key" TEXT NOT NULL,
  "category" "ItemCategory" NOT NULL,
  "name" TEXT NOT NULL,
  "parent_id" UUID,
  "pos_x" DOUBLE PRECISION NOT NULL,
  "pos_z" DOUBLE PRECISION NOT NULL,
  "elevation" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "rotation" INTEGER NOT NULL DEFAULT 0,
  "width" DOUBLE PRECISION NOT NULL,
  "depth" DOUBLE PRECISION NOT NULL,
  "height" DOUBLE PRECISION NOT NULL,
  "variant" TEXT,
  "color" TEXT,
  "props" JSONB,
  "chair_count" INTEGER,
  "shape" TEXT,
  "status" "ItemStatus" NOT NULL DEFAULT 'AVAILABLE',
  "zone_id" TEXT,
  "retired_at" TIMESTAMPTZ(3),
  "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(3) NOT NULL,
  CONSTRAINT "items_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "items_parent_id_idx" ON "items"("parent_id");
CREATE INDEX "items_category_idx" ON "items"("category");
ALTER TABLE "items" ADD CONSTRAINT "items_parent_id_fkey"
  FOREIGN KEY ("parent_id") REFERENCES "items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "rooms" (
  "id" TEXT NOT NULL DEFAULT 'main',
  "floor_width" DOUBLE PRECISION NOT NULL,
  "floor_depth" DOUBLE PRECISION NOT NULL,
  "floor_finish" TEXT NOT NULL,
  "wall_height" DOUBLE PRECISION NOT NULL,
  "wall_thickness" DOUBLE PRECISION NOT NULL,
  "wall_finish" TEXT,
  "walls_hidden" BOOLEAN NOT NULL DEFAULT false,
  "updated_at" TIMESTAMPTZ(3) NOT NULL,
  CONSTRAINT "rooms_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "LAYOUT_DRAFTS" (
  "id" SERIAL NOT NULL,
  "admin_id" INTEGER NOT NULL,
  "base_version" VARCHAR(64) NOT NULL,
  "data" JSONB NOT NULL,
  "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(3) NOT NULL,
  CONSTRAINT "LAYOUT_DRAFTS_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "LAYOUT_DRAFTS_admin_id_key" ON "LAYOUT_DRAFTS"("admin_id");
ALTER TABLE "LAYOUT_DRAFTS" ADD CONSTRAINT "LAYOUT_DRAFTS_admin_id_fkey"
  FOREIGN KEY ("admin_id") REFERENCES "ADMIN"("admin_id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "booking_groups" (
  "id" UUID NOT NULL,
  "mode" "BookingMode" NOT NULL,
  "guest_name" TEXT NOT NULL,
  "guest_phone" TEXT,
  "guest_email" TEXT,
  "party_size" INTEGER NOT NULL,
  "date" DATE NOT NULL,
  "start_time" TIME(6) NOT NULL,
  "end_time" TIME(6) NOT NULL,
  "special_requests" TEXT,
  "status" "ReservationStatus" NOT NULL DEFAULT 'confirmed',
  "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "booking_groups_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "booking_groups_date_status_idx" ON "booking_groups"("date", "status");

CREATE TABLE "booking_items" (
  "id" UUID NOT NULL,
  "group_id" UUID NOT NULL,
  "item_id" UUID NOT NULL,
  "date" DATE NOT NULL,
  "start_time" TIME(6) NOT NULL,
  "end_time" TIME(6) NOT NULL,
  CONSTRAINT "booking_items_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "booking_items_item_id_date_idx" ON "booking_items"("item_id", "date");
ALTER TABLE "booking_items" ADD CONSTRAINT "booking_items_group_id_fkey"
  FOREIGN KEY ("group_id") REFERENCES "booking_groups"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "booking_items" ADD CONSTRAINT "booking_items_item_id_fkey"
  FOREIGN KEY ("item_id") REFERENCES "items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
