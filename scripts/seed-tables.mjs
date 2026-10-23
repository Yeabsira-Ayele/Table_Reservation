// One-off: loads the 23 tables that used to be hardcoded in the 3D scene into the backend.
// Usage (Node 18+, backend running, an owner/admin account):
//   API_URL=http://localhost:3000 ADMIN_EMAIL=you@x.com ADMIN_PASSWORD=secret node scripts/seed-tables.mjs
// Set CATEGORY_* below to values that exist in enum TableCategory in schema.prisma.
const API = process.env.API_URL ?? 'http://localhost:3000';
const CATEGORY = { two: 'standard', four: 'standard', family: 'family' };

const rect = (cap, w, d) => ({ shape: 'rect', width: w, depth: d, seating_capacity: cap });
const two = rect(2, 0.9, 0.9), four = rect(4, 1.5, 0.9);
const T = (name, base, cat, x, z, rotation = 0, zone) => ({ name, category: CATEGORY[cat], ...base, pos_x: x, pos_z: z, rotation, zone });

const tables = [
  T('Table 1', two, 'two', -9, -2.5), T('Table 2', two, 'two', -9, 0.2), T('Table 3', two, 'two', -9, 2.8), T('Table 4', four, 'four', -9, 5.5),
  T('Table 5', four, 'four', -6.5, -2), T('Table 6', four, 'four', -6.5, 1),
  T('Table 7', two, 'two', -4.3, -2), T('Table 8', two, 'two', -4.3, 1.2),
  T('Table 9', four, 'four', -2, -2), T('Table 10', four, 'four', -2, 1),
  T('Table 11', two, 'two', 1.5, -2), T('Table 12', two, 'two', 1.5, 1),
  T('Table 13', { shape: 'round', radius: 0.7, seating_capacity: 6 }, 'family', 4, -3.2),
  T('Table 14', { shape: 'round', radius: 0.6, seating_capacity: 5 }, 'family', 4, 0),
  T('Table 15', { shape: 'round', radius: 0.7, seating_capacity: 6 }, 'family', 4, 4),
  ...[-9, -7, -5, -3, 5, 3].map((x, i) => T(`Table ${16 + i}`, four, 'family', x, 8.5, 90)),
  T('Table 22', four, 'four', -5.5, 5.5, 90), T('Table 23', four, 'four', -2.5, 5.5, 90),
];

const login = await fetch(`${API}/auth/sign-in`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD }),
});
if (!login.ok) throw new Error(`Login failed: ${login.status} ${await login.text()}`);
const cookie = login.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');

for (const { zone, ...body } of tables) {
  const res = await fetch(`${API}/admin/tables`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify(body),
  });
  console.log(res.ok ? 'created' : `FAILED ${res.status}`, body.name, res.ok ? '' : await res.text());
}
