import {
  dbTimeToHHmm, hhmmToDbTime, isTimeBetween, rangesOverlap,
} from './time-range.js';

describe('time-range', () => {
  it('treats back-to-back ranges as non-overlapping', () => {
    expect(rangesOverlap({ start: '18:00', end: '19:00' }, { start: '19:00', end: '20:00' })).toBe(false);
  });
  it('detects overlap', () => {
    expect(rangesOverlap({ start: '18:00', end: '19:00' }, { start: '18:30', end: '19:30' })).toBe(true);
  });
  it('round-trips HH:mm through a DB time', () => {
    expect(dbTimeToHHmm(hhmmToDbTime('18:30'))).toBe('18:30');
  });
  it('isTimeBetween is inclusive on both ends', () => {
    expect(isTimeBetween('21:00', '12:00', '21:00')).toBe(true);
    expect(isTimeBetween('21:30', '12:00', '21:00')).toBe(false);
  });
});
