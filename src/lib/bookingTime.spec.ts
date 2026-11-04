import { afterEach, describe, expect, it, vi } from 'vitest';
import { todayInRestaurant, validateBookingTime } from './bookingTime';

describe('restaurant time helpers', () => {
  afterEach(() => vi.useRealTimers());

  it('uses UTC+3 for the restaurant-local date', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-10-16T21:30:00.000Z'));
    expect(todayInRestaurant()).toBe('2026-10-17');
  });

  it('validates future times against restaurant-local today', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-10-16T21:30:00.000Z'));
    const hours = [{ day_of_week: 6, is_closed: false, open_time: '00:00', close_time: '23:30' }];

    expect(validateBookingTime({ date: '2026-10-17', from: '00:30', to: '01:00' }, hours))
      .toBe('The start time must be in the future.');
    expect(validateBookingTime({ date: '2026-10-17', from: '01:00', to: '01:30' }, hours))
      .toBeNull();
  });

  it('rejects an end after closing and accepts an end at closing', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-10-16T20:00:00.000Z'));
    const hours = [{ day_of_week: 6, is_closed: false, open_time: '09:00', close_time: '17:00' }];

    expect(validateBookingTime({ date: '2026-10-17', from: '16:30', to: '17:00' }, hours))
      .toBeNull();
    expect(validateBookingTime({ date: '2026-10-17', from: '16:30', to: '17:30' }, hours))
      .toBe('The end time must be at or before closing time.');
  });

  it('requires end after start and leaves hour checks to the backend when no hours exist', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-10-16T20:00:00.000Z'));
    expect(validateBookingTime(
      { date: '2026-10-17', from: '12:00', to: '12:00' },
      [],
    )).toBe('The end time must be after the start time.');
    expect(validateBookingTime(
      { date: '2026-10-17', from: '12:00', to: '12:30' },
      [],
    )).toBeNull();
  });
});
