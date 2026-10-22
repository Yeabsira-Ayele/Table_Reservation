// lib/availability.ts
import type { MarkerState } from '@/lib/types';

/** Times are minutes from midnight. date is 'YYYY-MM-DD' (local). */
export interface TimeRange {
  date: string;
  start: number;
  end: number;
}

export interface Booking {
  tableId: number;
  date: string;
  start: number;
  end: number;
}

// ---------- Time helpers ----------
export const STEP = 30; // minutes, like the dropdown in your screenshot
export const OPEN = 12 * 60; // 12:00 PM
export const CLOSE = 23 * 60 + 30; // 11:30 PM (last selectable time)

export const TIME_OPTIONS: number[] = Array.from(
  { length: (CLOSE - OPEN) / STEP + 1 },
  (_, i) => OPEN + i * STEP,
);

export function formatTime(min: number): string {
  const h24 = Math.floor(min / 60) % 24;
  const m = min % 60;
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function toDateString(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDays(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return toDateString(d);
}

export function formatDateLabel(date: string): string {
  if (date === addDays(0)) return 'Today';
  if (date === addDays(1)) return 'Tomorrow';
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function defaultRange(): TimeRange {
  return { date: addDays(0), start: 19 * 60, end: 21 * 60 };
}

const overlaps = (a: { start: number; end: number }, b: { start: number; end: number }) =>
  a.start < b.end && b.start < a.end;

// ---------- Mock data (replace with your API) ----------
const MOCK_BOOKINGS: Omit<Booking, 'date'>[] = [
  { tableId: 1, start: 12 * 60, end: 14 * 60 },
  { tableId: 2, start: 19 * 60, end: 21 * 60 },
  { tableId: 3, start: 18 * 60 + 30, end: 20 * 60 },
  { tableId: 4, start: 20 * 60, end: 22 * 60 },
  { tableId: 5, start: 13 * 60, end: 15 * 60 },
  { tableId: 6, start: 19 * 60 + 30, end: 21 * 60 + 30 },
  { tableId: 8, start: 17 * 60, end: 19 * 60 },
  { tableId: 9, start: 21 * 60, end: 23 * 60 },
];

/**
 * Returns the ids of tables that are booked during `range`.
 * Mock version: same bookings every day. When your API is ready, only this
 * function changes, e.g.:
 *
 *   const res = await fetch(`/api/bookings?date=${range.date}&start=${range.start}&end=${range.end}`);
 *   return new Set<number>((await res.json()).bookedTableIds);
 */
export async function fetchBookedTableIds(range: TimeRange): Promise<Set<number>> {
  await new Promise((r) => setTimeout(r, 150)); // fake latency
  return new Set(MOCK_BOOKINGS.filter((b) => overlaps(b, range)).map((b) => b.tableId));
}

/**
 * Turns booked ids into the `markers` record the Viewport already expects.
 * Adjust the two state values to whatever your MarkerState actually uses.
 */
export function buildMarkers(
  tableIds: number[],
  booked: Set<number>,
): Record<number, MarkerState> {
  const out: Record<number, MarkerState> = {};
  for (const id of tableIds) {
    out[id] = booked.has(id) ? 'reserved' : 'available';
  }
  return out;
}