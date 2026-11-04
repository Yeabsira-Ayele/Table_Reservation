import { describe, expect, it } from 'vitest';
import { availabilityQuery, bookingAvailabilityQuery } from './availabilityApi';

const range = {
  date: '2026-12-01',
  start_time: '18:00',
  end_time: '19:00',
};

describe('booking availability query', () => {
  it('sends party_size for solo requests from 1 through 20', () => {
    expect(availabilityQuery(bookingAvailabilityQuery({ ...range, mode: 'SOLO', partySize: 1 })))
      .toContain('party_size=1');
    expect(availabilityQuery(bookingAvailabilityQuery({ ...range, mode: 'SOLO', partySize: 20 })))
      .toContain('party_size=20');
  });

  it('omits party_size for solo parties over 20 and for every group request', () => {
    expect(availabilityQuery(bookingAvailabilityQuery({ ...range, mode: 'SOLO', partySize: 21 })))
      .not.toContain('party_size');
    expect(availabilityQuery(bookingAvailabilityQuery({ ...range, mode: 'GROUP', partySize: 6 })))
      .not.toContain('party_size');
  });
});
