// Seeds: default admin (owner), zones, the demo floor plan (23 tables),
// opening hours and settings. Safe to run repeatedly.
// Run with:  npm run seed
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PasswordHasher } from '@nestjs/authentication';

const ADMIN = {
  name: 'admin',
  email: 'admin@gmail.com',
  password: 'admin123',
};

// TIME columns hold wall-clock time; written as UTC on 1970-01-01 so "12:00"
// means 12:00 restaurant-local (same convention the reservations service uses).
const t = (hhmm) => new Date(`1970-01-01T${hhmm}:00.000Z`);

const ZONES = [
  { name: 'Left window', area_type: 'indoor' },
  { name: 'Bar side', area_type: 'indoor' },
  { name: 'Center left', area_type: 'indoor' },
  { name: 'Back wall', area_type: 'indoor' },
  { name: 'Center', area_type: 'indoor' },
  { name: 'Center right', area_type: 'indoor' },
  { name: 'Right side', area_type: 'indoor' },
  { name: 'Entrance right', area_type: 'indoor' },
  { name: 'Entrance left', area_type: 'indoor' },
  { name: 'Outside', area_type: 'outdoor' },
];

const rect = (id, category, w, d, cap, x, z, zone, rot = 0) => ({
  id, category, shape: 'rect', width: w, depth: d, radius: null,
  cap, x, z, zone, rot,
});
const round = (id, r, cap, x, z, zone) => ({
  id, category: 'group', shape: 'round', width: null, depth: null, radius: r,
  cap, x, z, zone, rot: 0,
});

const TABLES = [
  // 1st column – left window
  rect(1, 'for_2', 0.9, 0.9, 2, -9, -2.5, 'Left window'),
  rect(2, 'for_2', 0.9, 0.9, 2, -9, 0.2, 'Left window'),
  rect(3, 'for_2', 0.9, 0.9, 2, -9, 2.8, 'Left window'),
  rect(4, 'for_4', 1.5, 0.9, 4, -9, 5.5, 'Left window'),
  // 2nd column
  rect(5, 'for_4', 1.5, 0.9, 4, -6.5, -2, 'Bar side'),
  rect(6, 'for_4', 1.5, 0.9, 4, -6.5, 1, 'Center left'),
  // 3rd column
  rect(7, 'for_2', 0.9, 0.9, 2, -4.3, -2, 'Center left'),
  rect(8, 'for_2', 0.9, 0.9, 2, -4.3, 1.2, 'Center left'),
  // 4th column – center dining area
  rect(9, 'for_4', 1.5, 0.9, 4, -2, -2, 'Back wall'),
  rect(10, 'for_4', 1.5, 0.9, 4, -2, 1, 'Center'),
  // 5th column
  rect(11, 'for_2', 0.9, 0.9, 2, 1.5, -2, 'Center right'),
  rect(12, 'for_2', 0.9, 0.9, 2, 1.5, 1, 'Center right'),
  // Last column – family / group dining (round)
  round(13, 0.7, 6, 4, -3.2, 'Right side'),
  round(14, 0.6, 5, 4, 0, 'Right side'),
  round(15, 0.7, 6, 4, 4, 'Entrance right'),
  // Outside
  rect(16, 'group', 1.5, 0.9, 4, -9, 8.5, 'Outside', 90),
  rect(17, 'group', 1.5, 0.9, 4, -7, 8.5, 'Outside', 90),
  rect(18, 'group', 1.5, 0.9, 4, -5, 8.5, 'Outside', 90),
  rect(19, 'group', 1.5, 0.9, 4, -3, 8.5, 'Outside', 90),
  rect(20, 'group', 1.5, 0.9, 4, 5, 8.5, 'Outside', 90),
  rect(21, 'group', 1.5, 0.9, 4, 3, 8.5, 'Outside', 90),
  // Around mirror
  rect(22, 'for_4', 1.5, 0.9, 4, -5.5, 5.5, 'Entrance left', 90),
  rect(23, 'for_4', 1.5, 0.9, 4, -2.5, 5.5, 'Entrance left', 90),
];

const SETTINGS = {
  slot_minutes: '30',
  default_duration_minutes: '90',
  max_party_size: '6',
};

const prisma = new PrismaClient();
// Same hasher (scrypt) the login uses, so the stored hash verifies at sign-in.
const hasher = new PasswordHasher();

try {
  // ── Admin (owner) ──
  const hashed_password = await hasher.hash(ADMIN.password);
  const admin = await prisma.admin.upsert({
    where: { email: ADMIN.email },
    update: { name: ADMIN.name, hashed_password, role: 'owner', is_active: true },
    create: { name: ADMIN.name, email: ADMIN.email, hashed_password, role: 'owner' },
  });
  console.log(`Admin ready: id=${admin.admin_id} email=${admin.email} role=${admin.role}`);

  // ── Zones ──
  const zoneIds = new Map();
  for (const [i, z] of ZONES.entries()) {
    const row = await prisma.zone.upsert({
      where: { name: z.name },
      update: { area_type: z.area_type, sort_order: i },
      create: { name: z.name, area_type: z.area_type, sort_order: i },
    });
    zoneIds.set(z.name, row.zone_id);
  }

  // ── Tables: only when the floor is empty, so tables an admin added are never overwritten ──
  const existing = await prisma.table.count();
  if (existing === 0) {
    await prisma.table.createMany({
      data: TABLES.map((s) => ({
        table_id: s.id,
        name: `T${s.id}`,
        category: s.category,
        shape: s.shape,
        seating_capacity: s.cap,
        width: s.width,
        depth: s.depth,
        radius: s.radius,
        pos_x: s.x,
        pos_z: s.z,
        rotation: s.rot,
        status: 'available',
        zone_id: zoneIds.get(s.zone),
      })),
    });
    // Explicit ids were used, so move the SERIAL sequence past them.
    await prisma.$executeRawUnsafe(
      `SELECT setval(pg_get_serial_sequence('"TABLES"', 'table_id'), (SELECT MAX(table_id) FROM "TABLES"))`,
    );
    console.log(`Seeded ${TABLES.length} tables.`);
  } else {
    console.log(`TABLES already has ${existing} row(s) – skipped table seeding.`);
  }

  // ── Opening hours: every day 12:00–21:00 (edit later from the admin panel) ──
  for (let day = 0; day <= 6; day++) {
    await prisma.openingHours.upsert({
      where: { day_of_week: day },
      update: {},
      create: { day_of_week: day, open_time: t('12:00'), close_time: t('21:00') },
    });
  }

  // ── Settings ──
  for (const [key, value] of Object.entries(SETTINGS)) {
    await prisma.setting.upsert({ where: { key }, update: {}, create: { key, value } });
  }
  console.log(`Seeded ${ZONES.length} zones, 7 opening-hour rows, ${Object.keys(SETTINGS).length} settings.`);
} finally {
  await prisma.$disconnect();
}