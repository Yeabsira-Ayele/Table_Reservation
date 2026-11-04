const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const mins = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));

export function t12(time: string) {
  const hour24 = Number(time.slice(0, 2));
  const hour = hour24 % 12 || 12;
  return `${hour}:${time.slice(3)} ${hour24 < 12 ? "AM" : "PM"}`;
}

export const rangeLabel = (from: string, to: string) => `${t12(from)} – ${t12(to)}`;

export const overlaps = (aStart: string, aEnd: string, bStart: string, bEnd: string) =>
  aStart < bEnd && bStart < aEnd;

export function fmtDate(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return iso;
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return `${DAYS[weekday]} ${day} ${MONTHS[month - 1]}`;
}

export function todayInRestaurant() {
  return new Date(Date.now() + 3 * 3600_000).toISOString().slice(0, 10);
}

export function validateBookingTime(
  range: { date: string; from: string; to: string },
  hours: Array<{ day_of_week: number; is_closed: boolean; open_time: string; close_time: string }>,
  now = new Date(),
): string | null {
  if (!range.from || !range.to) return 'Choose a start and end time.';
  if (mins(range.to) <= mins(range.from)) return 'The end time must be after the start time.';

  const restaurantNow = new Date(now.getTime() + 3 * 3600_000);
  const today = restaurantNow.toISOString().slice(0, 10);
  if (range.date < today) return 'Choose a future date.';
  if (range.date === today) {
    const nowMinute = restaurantNow.getUTCHours() * 60 + restaurantNow.getUTCMinutes();
    if (mins(range.from) <= nowMinute) return 'The start time must be in the future.';
  }

  if (hours.length === 0) return null;
  const weekday = new Date(`${range.date}T00:00:00.000Z`).getUTCDay();
  const day = hours.find((entry) => entry.day_of_week === weekday);
  if (!day || day.is_closed) return 'The restaurant is closed on this date.';
  if (mins(range.from) < mins(day.open_time) || mins(range.from) >= mins(day.close_time)) {
    return 'The start time must be within opening hours.';
  }
  if (mins(range.to) > mins(day.close_time)) return 'The end time must be at or before closing time.';
  return null;
}

export function addDays(iso: string, days: number) {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}
