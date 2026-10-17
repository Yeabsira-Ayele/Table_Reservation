import { rangesOverlap, dbTimeToHHmm } from './time-range.js';

describe('rangesOverlap', () => {
  const base = { start: '18:00', end: '19:00' };

  it('detects partial overlap at either end', () => {
    expect(rangesOverlap(base, { start: '17:30', end: '18:30' })).toBe(true);
    expect(rangesOverlap(base, { start: '18:30', end: '19:30' })).toBe(true);
  });
  it('detects containment both ways', () => {
    expect(rangesOverlap(base, { start: '18:15', end: '18:45' })).toBe(true);
    expect(rangesOverlap(base, { start: '17:00', end: '20:00' })).toBe(true);
  });
  it('detects identical ranges', () => {
    expect(rangesOverlap(base, { ...base })).toBe(true);
  });
  it('allows back-to-back bookings', () => {
    expect(rangesOverlap(base, { start: '19:00', end: '20:00' })).toBe(false);
    expect(rangesOverlap(base, { start: '17:00', end: '18:00' })).toBe(false);
  });
  it('allows disjoint ranges', () => {
    expect(rangesOverlap(base, { start: '20:00', end: '21:00' })).toBe(false);
  });
});

describe('dbTimeToHHmm', () => {
  it('formats a Postgres TIME value', () => {
    expect(dbTimeToHHmm(new Date('1970-01-01T09:05:00.000Z'))).toBe('09:05');
  });
});
