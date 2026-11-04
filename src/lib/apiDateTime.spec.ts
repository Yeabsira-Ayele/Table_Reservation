import { describe, expect, it } from 'vitest';
import { apiDate, apiTime } from './apiDateTime';

describe('booking boundary time and date helpers', () => {
  it('reads the written HH:mm value without timezone conversion', () => {
    expect(apiTime('1970-01-01T18:30:00.000Z')).toBe('18:30');
    expect(apiTime('18:30')).toBe('18:30');
  });

  it('normalizes date-only and ISO date strings', () => {
    expect(apiDate('2026-10-16T00:00:00.000Z')).toBe('2026-10-16');
    expect(apiDate('2026-10-16')).toBe('2026-10-16');
  });

  it('rejects malformed values instead of displaying them as valid times', () => {
    expect(() => apiTime('noon')).toThrow('invalid booking time');
    expect(() => apiDate('not-a-date')).toThrow('invalid booking date');
  });
});
