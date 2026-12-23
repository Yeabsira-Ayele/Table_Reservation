import { describe, expect, it } from 'vitest';
import {
  diffBusinessDays,
  getBusinessDateString,
  getBusinessDateWindowUtc,
  parseBusinessDate,
} from './business-date.js';

describe('business-date (4 AM UTC+3 cutoff)', () => {
  it('treats 03:59 local time (00:59 UTC) as the previous business day', () => {
    expect(getBusinessDateString(new Date('2026-12-23T00:59:59.999Z'))).toBe(
      '2026-12-22',
    );
  });

  it('starts the new business day at 04:00 local time (01:00 UTC)', () => {
    expect(getBusinessDateString(new Date('2026-12-23T01:00:00.000Z'))).toBe(
      '2026-12-23',
    );
  });

  it('computes exact UTC timestamp window for a business date range', () => {
    const { startUtc, endExclusiveUtc } = getBusinessDateWindowUtc(
      parseBusinessDate('2026-12-20'),
      parseBusinessDate('2026-12-22'),
    );
    expect(startUtc.toISOString()).toBe('2026-12-20T01:00:00.000Z');
    expect(endExclusiveUtc.toISOString()).toBe('2026-12-23T01:00:00.000Z');
  });

  it('computes non-negative age in business days', () => {
    expect(
      diffBusinessDays(
        parseBusinessDate('2026-12-20'),
        parseBusinessDate('2026-12-23'),
      ),
    ).toBe(3);
    expect(
      diffBusinessDays(
        parseBusinessDate('2026-12-23'),
        parseBusinessDate('2026-12-20'),
      ),
    ).toBe(0);
  });

  it('rejects invalid calendar dates', () => {
    expect(() => parseBusinessDate('2026-02-30')).toThrow();
    expect(() => parseBusinessDate('not-a-date')).toThrow();
  });
});
