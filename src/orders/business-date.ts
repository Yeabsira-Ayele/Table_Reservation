import { BadRequestException } from '@nestjs/common';
import { RESTAURANT_UTC_OFFSET_HOURS } from '../admin/admin.service.js';

export const BUSINESS_DAY_CUTOFF_HOUR = 4;

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Computes the restaurant business date (YYYY-MM-DD) for a given instant.
 * Business day runs from 04:00 local time (UTC+3) to 03:59:59.999 local time
 * the next calendar day.
 */
export function getBusinessDateString(now: Date = new Date()): string {
  const shiftMs =
    (RESTAURANT_UTC_OFFSET_HOURS - BUSINESS_DAY_CUTOFF_HOUR) * 3_600_000;
  const adjusted = new Date(now.getTime() + shiftMs);
  return adjusted.toISOString().slice(0, 10);
}

/**
 * Parses a YYYY-MM-DD string into a UTC midnight Date suitable for Prisma @db.Date.
 */
export function parseBusinessDate(dateStr?: string): Date {
  const value = dateStr ?? getBusinessDateString();
  if (!DATE_PATTERN.test(value)) {
    throw new BadRequestException('Invalid date format. Expected YYYY-MM-DD.');
  }
  const [y, m, d] = value.split('-').map(Number);
  const parsed = new Date(Date.UTC(y, m - 1, d));
  if (
    parsed.getUTCFullYear() !== y ||
    parsed.getUTCMonth() !== m - 1 ||
    parsed.getUTCDate() !== d
  ) {
    throw new BadRequestException('Invalid calendar date.');
  }
  return parsed;
}

export function formatBusinessDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function diffBusinessDays(fromDate: Date, toDate: Date): number {
  const msPerDay = 86_400_000;
  const a = Date.UTC(
    fromDate.getUTCFullYear(),
    fromDate.getUTCMonth(),
    fromDate.getUTCDate(),
  );
  const b = Date.UTC(
    toDate.getUTCFullYear(),
    toDate.getUTCMonth(),
    toDate.getUTCDate(),
  );
  return Math.max(0, Math.floor((b - a) / msPerDay));
}

export function addCalendarDays(date: Date, days: number): Date {
  return new Date(
    Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth(),
      date.getUTCDate() + days,
    ),
  );
}

/**
 * Converts an inclusive business-date range [fromDate, toDate] into the exact
 * UTC timestamp window [startUtc, endExclusiveUtc) honoring the 04:00 AM local cutoff.
 */
export function getBusinessDateWindowUtc(
  fromDate: Date,
  toDate: Date,
): { startUtc: Date; endExclusiveUtc: Date } {
  const offsetHours = BUSINESS_DAY_CUTOFF_HOUR - RESTAURANT_UTC_OFFSET_HOURS;
  const startUtc = new Date(
    Date.UTC(
      fromDate.getUTCFullYear(),
      fromDate.getUTCMonth(),
      fromDate.getUTCDate(),
      offsetHours,
      0,
      0,
      0,
    ),
  );
  const endExclusiveUtc = new Date(
    Date.UTC(
      toDate.getUTCFullYear(),
      toDate.getUTCMonth(),
      toDate.getUTCDate() + 1,
      offsetHours,
      0,
      0,
      0,
    ),
  );
  return { startUtc, endExclusiveUtc };
}
