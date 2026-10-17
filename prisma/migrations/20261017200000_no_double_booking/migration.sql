CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE "RESERVATIONS"
ADD CONSTRAINT reservations_time_valid CHECK (end_time > start_time);

ALTER TABLE "RESERVATIONS"
ADD CONSTRAINT reservations_no_overlap
EXCLUDE USING gist (
  table_id WITH =,
  tsrange(reservation_date + start_time, reservation_date + end_time) WITH &&
);