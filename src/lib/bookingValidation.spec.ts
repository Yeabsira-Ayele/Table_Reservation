import { describe, expect, it } from 'vitest';
import { isValidPhoneNumber, MAX_GUESTS, MAX_ITEMS, validateBooking, type BookingFields } from './bookingValidation';

const valid: BookingFields = {
  first_name: 'Ada',
  last_name: 'Lovelace',
  phone_number: '+251911000000',
  email: '',
  special_requests: '',
  guests: '2',
};

describe('booking validation', () => {
  it('shares the restaurant phone format across public booking forms', () => {
    expect(isValidPhoneNumber('+251911000000')).toBe(true);
    expect(isValidPhoneNumber('1234567')).toBe(true);
    expect(isValidPhoneNumber('123456')).toBe(false);
    expect(isValidPhoneNumber('+1234567890123456')).toBe(false);
  });

  it('requires exactly one unit for solo mode', () => {
    expect(validateBooking(valid, 'SOLO', 0, 0).guests).toContain('exactly one');
    expect(validateBooking(valid, 'SOLO', 2, 4).guests).toContain('exactly one');
    expect(validateBooking(valid, 'SOLO', 1, 2)).toEqual({});
  });

  it('permits one or more units for a group and checks combined capacity', () => {
    expect(validateBooking(valid, 'GROUP', 1, 2)).toEqual({});
    expect(validateBooking(valid, 'GROUP', 2, 1).guests).toContain('seat 1 guests');
  });

  it('enforces the hard guest and unit limits', () => {
    expect(validateBooking({ ...valid, guests: String(MAX_GUESTS) }, 'GROUP', 1, MAX_GUESTS)).toEqual({});
    expect(validateBooking({ ...valid, guests: String(MAX_GUESTS + 1) }, 'GROUP', 1, 40).guests)
      .toContain('1 to 30');
    expect(validateBooking(valid, 'GROUP', MAX_ITEMS, 40)).toEqual({});
    expect(validateBooking(valid, 'GROUP', MAX_ITEMS + 1, 40).guests)
      .toContain(`no more than ${MAX_ITEMS}`);
  });

  it('validates contact fields and request length', () => {
    const fields = { ...valid, first_name: '', phone_number: 'abc', email: 'bad', special_requests: 'x'.repeat(501) };
    expect(validateBooking(fields, 'SOLO', 1, 2)).toMatchObject({
      first_name: expect.any(String),
      phone_number: expect.any(String),
      email: expect.any(String),
      special_requests: expect.any(String),
    });
  });
});
