// Display helpers for time ranges. Pure functions, safe on server and client.
export const MIN_MINUTES = 60;

// 11:00 to 23:00 in 30-minute steps, as "HH:mm".
export const slots = Array.from({ length: 25 }, (_, i) => {
  const m = 660 + i * 30;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
});

export const PRESETS = [
  { label: "Lunch", from: "12:00", to: "15:00" },
  { label: "Afternoon", from: "15:00", to: "19:00" },
  { label: "Dinner", from: "19:00", to: "22:00" },
] as const;

export const mins = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));

export function t12(t: string) {
  const h24 = Number(t.slice(0, 2));
  const h = h24 % 12 || 12;
  return `${h}:${t.slice(3)} ${h24 < 12 ? "AM" : "PM"}`;
}

export const rangeLabel = (from: string, to: string) => `${t12(from)} – ${t12(to)}`;

export const overlaps = (aFrom: string, aTo: string, bFrom: string, bTo: string) =>
  aFrom < bTo && bFrom < aTo;

// Is a table free for the whole range? Mirrors the server rule (half-open ranges, so
// back-to-back bookings are fine). The server stays the authority; this is a second look.
export const isFreeFor = (
  t: { status: string; booked_ranges: { start: string; end: string }[] },
  from: string,
  to: string,
) => t.status === "available" && !t.booked_ranges.some((b) => overlaps(from, to, b.start, b.end));

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Manual formatting (not toLocaleDateString) so server and client render identical text.
export function fmtDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  const day = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return `${DAYS[day]} ${d} ${MONTHS[m - 1]}`;
}

// The restaurant runs on UTC+3, the same offset the backend uses for its "in the past" check.
export function todayInRestaurant() {
  return new Date(Date.now() + 3 * 3600_000).toISOString().slice(0, 10);
}

export function addDays(iso: string, n: number) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}
