export function apiDate(value: string): string {
  const date = value.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error('The API returned an invalid booking date.');
  }
  return date;
}

export function apiTime(value: string): string {
  const time = value.length > 5 ? value.slice(11, 16) : value;
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    throw new Error('The API returned an invalid booking time.');
  }
  return time;
}
