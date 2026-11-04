import { describe, expect, it } from 'vitest';
import { resolveBookingConflicts } from './bookingConflicts';
import type { AvailableUnit } from './availabilityApi';

const units: AvailableUnit[] = [
  { id: 'one', name: 'Table 1', category: 'SEATING', chairCount: 4, state: 'available', available: true, booked_ranges: [], parentId: null },
  { id: 'two', name: 'Bar seat 2', category: 'SEAT', chairCount: 1, state: 'available', available: true, booked_ranges: [], parentId: 'bar' },
];

describe('booking conflict mapping', () => {
  it('deselects only named conflicting selections and keeps the rest', () => {
    expect(resolveBookingConflicts(['one', 'two'], ['two'], undefined, units)).toEqual({
      conflictingIds: ['two'],
      retainedIds: ['one'],
      message: 'Bar seat 2 was just taken. The rest of your selection is unchanged.',
    });
  });

  it('keeps every selection and gives the fallback message for an empty id list', () => {
    expect(resolveBookingConflicts(['one', 'two'], [], undefined, units)).toEqual({
      conflictingIds: [],
      retainedIds: ['one', 'two'],
      message: 'A table or seat was just taken. Please check the states and confirm again.',
    });
  });
});
