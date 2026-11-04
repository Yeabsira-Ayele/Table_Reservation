INSERT INTO "SETTINGS" ("key", "value")
VALUES
  ('maxItemsPerGroup', '10'::jsonb),
  ('maxGuestsPerGroup', '30'::jsonb),
  ('bookingProtectionEnabled', 'false'::jsonb)
ON CONFLICT ("key") DO NOTHING;
