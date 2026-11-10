CREATE EXTENSION IF NOT EXISTS btree_gist;

-- "active" mirrors the group's status so the constraint can ignore
-- cancelled / completed / no_show bookings
ALTER TABLE "booking_items" ADD COLUMN "active" BOOLEAN NOT NULL DEFAULT true;

ALTER TABLE "booking_items"
  ADD CONSTRAINT booking_items_time_valid CHECK (end_time > start_time);

ALTER TABLE "booking_groups"
  ADD CONSTRAINT booking_groups_time_valid CHECK (end_time > start_time),
  ADD CONSTRAINT booking_groups_party_size_valid CHECK (party_size > 0);

-- The double-booking guard
ALTER TABLE "booking_items"
  ADD CONSTRAINT reservations_no_overlap
  EXCLUDE USING gist (
    item_id WITH =,
    tsrange(date + start_time, date + end_time) WITH &&
  ) WHERE (active);

-- Keep "active" in sync when a group's status changes
CREATE OR REPLACE FUNCTION sync_booking_items_active() RETURNS trigger AS $$
BEGIN
  UPDATE "booking_items"
     SET active = NEW.status IN ('pending', 'confirmed', 'seated')
   WHERE group_id = NEW.id;
  RETURN NEW;
END
$$ LANGUAGE plpgsql;

CREATE TRIGGER booking_groups_status_sync
AFTER UPDATE OF status ON "booking_groups"
FOR EACH ROW
WHEN (OLD.status IS DISTINCT FROM NEW.status)
EXECUTE FUNCTION sync_booking_items_active();