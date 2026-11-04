import { describe, expect, it } from 'vitest';
import { NEXT_BOOKING_STATUSES } from './reservationStatus';

describe('reservation status transitions', () => {
  it('exposes only the backend-supported next steps', () => {
    expect(NEXT_BOOKING_STATUSES.pending).toEqual(['confirmed', 'cancelled']);
    expect(NEXT_BOOKING_STATUSES.confirmed).toEqual(['seated', 'cancelled', 'no_show']);
    expect(NEXT_BOOKING_STATUSES.seated).toEqual(['completed']);
    expect(NEXT_BOOKING_STATUSES.completed).toEqual([]);
  });
});
