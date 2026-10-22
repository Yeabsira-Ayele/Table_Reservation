// Time ranges are "HH:mm" strings, which sort correctly as plain strings.
export interface TimeRange {
  start: string;
  end: string;
}

// Half-open intervals [start, end): a booking ending at 19:00 does not clash
// with one starting at 19:00. This matches the tsrange() default used by the
// reservations_no_overlap exclusion constraint in the database.
export function rangesOverlap(a: TimeRange, b: TimeRange): boolean {
  return a.start < b.end && b.start < a.end;
}

export function dbTimeToHHmm(value: Date): string {
  return value.toISOString().slice(11, 16);
}

// Inverse of dbTimeToHHmm: how a wall-clock "HH:mm" is written to a Postgres TIME column.
export function hhmmToDbTime(hhmm: string): Date {
  return new Date(`1970-01-01T${hhmm}:00.000Z`);
}

// Inclusive on both ends: from <= time <= to.
export function isTimeBetween(time: string, from: string, to: string): boolean {
  return from <= time && time <= to;
}