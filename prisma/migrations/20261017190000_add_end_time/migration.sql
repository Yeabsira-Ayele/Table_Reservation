DROP INDEX IF EXISTS "RESERVATIONS_table_id_reservation_date_reservation_time_key";

ALTER TABLE "RESERVATIONS" RENAME COLUMN "reservation_time" TO "start_time";

ALTER TABLE "RESERVATIONS" ADD COLUMN "end_time" TIME NOT NULL DEFAULT '00:00';
UPDATE "RESERVATIONS" SET "end_time" = "start_time" + INTERVAL '1 hour';
ALTER TABLE "RESERVATIONS" ALTER COLUMN "end_time" DROP DEFAULT;

CREATE INDEX "RESERVATIONS_table_id_reservation_date_idx"
ON "RESERVATIONS"("table_id", "reservation_date");