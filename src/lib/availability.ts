import type { Reservations, TableDef, TableStatus } from './types';

export const slotKey = (date: string, time: string) => date + time;

function hash(s: string): number {
  let h = 7;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

/**
 * Deterministic demo availability. Swap this for an API call when a real
 * booking backend exists.
 */
export function tableStatus(
  table: TableDef,
  date: string,
  time: string,
  guests: number,
  reservations: Reservations,
): TableStatus {
  const key = slotKey(date, time);
  // Real reservations made in the app always win.
  if (reservations[key + table.id]) return 'reserved';
  // Party doesn't fit: not a reservation/occupancy state, so it keeps its own status.
  if (table.cap < guests) return 'too_small';
  // Demo backend data (replace with an API call): some slots are reserved, some are in use.
  const h = hash(key + 't' + table.id);
  return h % 4 === 0 ? 'reserved' : h % 9 === 0 ? 'occupied' : 'available';
}