-- CreateEnum
CREATE TYPE "AdminRole" AS ENUM ('owner', 'admin', 'staff');

-- CreateEnum
CREATE TYPE "TableShape" AS ENUM ('rect', 'round');

-- CreateEnum
CREATE TYPE "TableCategory" AS ENUM ('for_2', 'for_4', 'group');

-- CreateEnum
CREATE TYPE "AreaType" AS ENUM ('indoor', 'outdoor');

-- CreateEnum
CREATE TYPE "ReservationStatus" AS ENUM ('pending', 'confirmed', 'seated', 'completed', 'cancelled', 'no_show');

-- CreateEnum
CREATE TYPE "ReservationSource" AS ENUM ('web', 'phone', 'walk_in', 'admin');

-- AlterTable
ALTER TABLE "ADMIN" ADD COLUMN     "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "is_active" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "role" "AdminRole" NOT NULL DEFAULT 'admin';

-- AlterTable
ALTER TABLE "CUSTOMERS" ADD COLUMN     "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "RESERVATIONS" ADD COLUMN     "party_size" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "source" "ReservationSource" NOT NULL DEFAULT 'web',
ADD COLUMN     "status" "ReservationStatus" NOT NULL DEFAULT 'confirmed',
ADD COLUMN     "updated_at" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "TABLES" ADD COLUMN     "category" "TableCategory" NOT NULL DEFAULT 'for_4',
ADD COLUMN     "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "depth" DOUBLE PRECISION,
ADD COLUMN     "min_capacity" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "pos_x" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "pos_z" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "radius" DOUBLE PRECISION,
ADD COLUMN     "rotation" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "shape" "TableShape" NOT NULL DEFAULT 'rect',
ADD COLUMN     "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "width" DOUBLE PRECISION,
ADD COLUMN     "zone_id" INTEGER,
ALTER COLUMN "status" SET DEFAULT 'available';

-- CreateTable
CREATE TABLE "ZONES" (
    "zone_id" SERIAL NOT NULL,
    "name" VARCHAR(50) NOT NULL,
    "area_type" "AreaType" NOT NULL DEFAULT 'indoor',
    "sort_order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ZONES_pkey" PRIMARY KEY ("zone_id")
);

-- CreateTable
CREATE TABLE "OPENING_HOURS" (
    "id" SERIAL NOT NULL,
    "day_of_week" INTEGER NOT NULL,
    "open_time" TIME NOT NULL,
    "close_time" TIME NOT NULL,
    "is_closed" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "OPENING_HOURS_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BLACKOUT_DATES" (
    "id" SERIAL NOT NULL,
    "date" DATE NOT NULL,
    "reason" VARCHAR(100),

    CONSTRAINT "BLACKOUT_DATES_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SETTINGS" (
    "key" VARCHAR(50) NOT NULL,
    "value" VARCHAR(255) NOT NULL,

    CONSTRAINT "SETTINGS_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "AUDIT_LOG" (
    "id" SERIAL NOT NULL,
    "admin_id" INTEGER,
    "action" VARCHAR(50) NOT NULL,
    "entity" VARCHAR(50) NOT NULL,
    "entity_id" INTEGER,
    "diff" JSONB,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AUDIT_LOG_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ZONES_name_key" ON "ZONES"("name");

-- CreateIndex
CREATE UNIQUE INDEX "OPENING_HOURS_day_of_week_key" ON "OPENING_HOURS"("day_of_week");

-- CreateIndex
CREATE UNIQUE INDEX "BLACKOUT_DATES_date_key" ON "BLACKOUT_DATES"("date");

-- CreateIndex
CREATE INDEX "AUDIT_LOG_entity_entity_id_idx" ON "AUDIT_LOG"("entity", "entity_id");

-- CreateIndex
CREATE INDEX "RESERVATIONS_reservation_date_status_idx" ON "RESERVATIONS"("reservation_date", "status");

-- CreateIndex
CREATE INDEX "TABLES_zone_id_idx" ON "TABLES"("zone_id");

-- CreateIndex
CREATE INDEX "TABLES_status_idx" ON "TABLES"("status");

-- AddForeignKey
ALTER TABLE "TABLES" ADD CONSTRAINT "TABLES_zone_id_fkey" FOREIGN KEY ("zone_id") REFERENCES "ZONES"("zone_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AUDIT_LOG" ADD CONSTRAINT "AUDIT_LOG_admin_id_fkey" FOREIGN KEY ("admin_id") REFERENCES "ADMIN"("admin_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- ═════════════════ Hand-written part (Prisma cannot express these) ═════════════════

-- Backfill existing rows, then remove the temporary defaults so the columns are
-- required going forward (matches schema.prisma).
UPDATE "TABLES" SET "category" = 'for_2' WHERE "seating_capacity" <= 2;
UPDATE "TABLES" SET "category" = 'for_4' WHERE "seating_capacity" BETWEEN 3 AND 4;
UPDATE "TABLES" SET "category" = 'group' WHERE "seating_capacity" >= 5;
UPDATE "TABLES" SET "width" = 0.9, "depth" = 0.9 WHERE "seating_capacity" <= 2;
UPDATE "TABLES" SET "width" = 1.5, "depth" = 0.9 WHERE "seating_capacity" > 2;
UPDATE "TABLES" SET "min_capacity" = LEAST("min_capacity", "seating_capacity");

ALTER TABLE "TABLES" ALTER COLUMN "category" DROP DEFAULT;
ALTER TABLE "TABLES" ALTER COLUMN "pos_x" DROP DEFAULT;
ALTER TABLE "TABLES" ALTER COLUMN "pos_z" DROP DEFAULT;
ALTER TABLE "TABLES" ALTER COLUMN "updated_at" DROP DEFAULT;

ALTER TABLE "RESERVATIONS" ALTER COLUMN "party_size" DROP DEFAULT;
ALTER TABLE "RESERVATIONS" ALTER COLUMN "updated_at" DROP DEFAULT;

-- Tables: sanity checks
ALTER TABLE "TABLES"
  ADD CONSTRAINT tables_capacity_valid
  CHECK (seating_capacity > 0 AND min_capacity >= 1 AND min_capacity <= seating_capacity);

ALTER TABLE "TABLES"
  ADD CONSTRAINT tables_geometry_valid
  CHECK (
    (shape = 'rect'  AND width IS NOT NULL AND depth IS NOT NULL AND width > 0 AND depth > 0) OR
    (shape = 'round' AND radius IS NOT NULL AND radius > 0)
  );

ALTER TABLE "TABLES"
  ADD CONSTRAINT tables_rotation_valid
  CHECK (rotation >= 0 AND rotation < 360);

-- Reservations: sanity checks (reservations_time_valid already exists)
ALTER TABLE "RESERVATIONS"
  ADD CONSTRAINT reservations_party_size_valid
  CHECK (party_size > 0);

-- Double-booking guard, now status-aware: cancelled / completed / no_show rows no
-- longer block the slot. Same constraint name as before, because the backend
-- looks for 'reservations_no_overlap' in the error message to return a 409.
ALTER TABLE "RESERVATIONS" DROP CONSTRAINT reservations_no_overlap;

ALTER TABLE "RESERVATIONS"
  ADD CONSTRAINT reservations_no_overlap
  EXCLUDE USING gist (
    table_id WITH =,
    tsrange(reservation_date + start_time, reservation_date + end_time) WITH &&
  )
  WHERE (status IN ('pending', 'confirmed', 'seated'));

-- Opening hours
ALTER TABLE "OPENING_HOURS"
  ADD CONSTRAINT opening_hours_day_valid CHECK (day_of_week BETWEEN 0 AND 6);

ALTER TABLE "OPENING_HOURS"
  ADD CONSTRAINT opening_hours_range_valid CHECK (is_closed OR close_time > open_time);