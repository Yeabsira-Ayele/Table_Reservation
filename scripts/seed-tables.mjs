// One-off: loads the 23 tables that used to be hardcoded in the 3D scene into the backend,
// with the same positions, sizes and place names ("Left window", "Entrance left"...).
// Usage (Node 18+, backend running, an owner/admin account):
//   API_URL=http://localhost:3001 ADMIN_EMAIL=you@x.com ADMIN_PASSWORD=secret node scripts/seed-tables.mjs
// Run it ONCE, on an empty table list, or you will get duplicates.
const API = process.env.API_URL ?? 'http://localhost:3001';

// enum TableCategory in schema.prisma
const TWO = 'for_2', FOUR = 'for_4', GROUP = 'group';

const rect = (seats, w, d) => ({ shape: 'rect', width: w, depth: d, seating_capacity: seats });
const round = (seats, r) => ({ shape: 'round', radius: r, seating_capacity: seats });
const two = rect(2, 0.9, 0.9), four = rect(4, 1.5, 0.9);

// Places (zones). "Outside" tables sit on the patio in front of the glass wall.
const ZONES = [
  ['Left window', 'indoor'], ['Bar side', 'indoor'], ['Center left', 'indoor'], ['Back wall', 'indoor'],
  ['Center', 'indoor'], ['Center right', 'indoor'], ['Right side', 'indoor'], ['Entrance right', 'indoor'],
  ['Entrance left', 'indoor'], ['Outside (entrance right)', 'outdoor'],
];

// [name, category, size, x, z, rotation, place]
const TABLES = [
  ['Table 1', TWO, two, -9, -2.5, 0, 'Left window'],
  ['Table 2', TWO, two, -9, 0.2, 0, 'Left window'],
  ['Table 3', TWO, two, -9, 2.8, 0, 'Left window'],
  ['Table 4', FOUR, four, -9, 5.5, 0, 'Left window'],
  ['Table 5', FOUR, four, -6.5, -2, 0, 'Bar side'],
  ['Table 6', FOUR, four, -6.5, 1, 0, 'Center left'],
  ['Table 7', TWO, two, -4.3, -2, 0, 'Center left'],
  ['Table 8', TWO, two, -4.3, 1.2, 0, 'Center left'],
  ['Table 9', FOUR, four, -2, -2, 0, 'Back wall'],
  ['Table 10', FOUR, four, -2, 1, 0, 'Center'],
  ['Table 11', TWO, two, 1.5, -2, 0, 'Center right'],
  ['Table 12', TWO, two, 1.5, 1, 0, 'Center right'],
  ['Table 13', GROUP, round(6, 0.7), 4, -3.2, 0, 'Right side'],
  ['Table 14', GROUP, round(5, 0.6), 4, 0, 0, 'Right side'],
  ['Table 15', GROUP, round(6, 0.7), 4, 4, 0, 'Entrance right'],
  ...[-9, -7, -5, -3, 5, 3].map((x, i) => [`Table ${16 + i}`, GROUP, four, x, 8.5, 90, 'Outside (entrance right)']),
  ['Table 22', FOUR, four, -5.5, 5.5, 90, 'Entrance left'],
  ['Table 23', FOUR, four, -2.5, 5.5, 90, 'Entrance left'],
];

const login = await fetch(`${API}/auth/sign-in`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD }),
});
if (!login.ok) throw new Error(`Login failed: ${login.status} ${await login.text()}`);
const cookie = login.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
const call = (path, method, body) =>
  fetch(`${API}${path}`, { method, headers: { 'Content-Type': 'application/json', Cookie: cookie }, body: body && JSON.stringify(body) });

// Zones first (reuse any that already exist), then the tables that point at them.
const existing = await (await call('/admin/zones', 'GET')).json();
const zoneId = new Map(existing.map((z) => [z.name, z.zone_id]));
for (const [i, [name, area_type]] of ZONES.entries()) {
  if (zoneId.has(name)) continue;
  const res = await call('/admin/zones', 'POST', { name, area_type, sort_order: i });
  if (!res.ok) throw new Error(`Zone ${name} failed: ${res.status} ${await res.text()}`);
  zoneId.set(name, (await res.json()).zone_id);
  console.log('zone created', name);
}

for (const [name, category, size, x, z, rotation, place] of TABLES) {
  const res = await call('/admin/tables', 'POST', { name, category, ...size, pos_x: x, pos_z: z, rotation, zone_id: zoneId.get(place) });
  console.log(res.ok ? 'created' : `FAILED ${res.status}`, name, res.ok ? '' : await res.text());
}
