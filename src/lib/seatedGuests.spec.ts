import { describe, expect, it } from 'vitest';
import { seatedGuestCounts } from './seatedGuests';
import type { AdminBooking } from '@/types/admin';

function booking(
  status: AdminBooking['status'],
  partySize: number,
  items: Array<{ id: string; typeKey: string; chairCount: number | null }>,
): AdminBooking {
  return {
    id: `${status}-${partySize}`,
    mode: 'GROUP',
    guestName: 'Guest',
    guestPhone: '',
    guestEmail: null,
    partySize,
    date: '2026-11-11',
    startTime: '12:00',
    endTime: '13:00',
    status,
    specialRequests: null,
    items: items.map((item, index) => ({
      id: `${item.id}-${index}`,
      itemId: item.id,
      date: '2026-11-11',
      startTime: '12:00',
      endTime: '13:00',
      item: { ...item, name: item.id },
    })),
  };
}

describe('seated guest allocation', () => {
  it('fills selected units in reservation order and skips bookings not marked seated', () => {
    const result = seatedGuestCounts([
      booking('confirmed', 2, [{ id: 'confirmed-table', typeKey: 'table-2', chairCount: 2 }]),
      booking('seated', 4, [
        { id: 'table-one', typeKey: 'table-2', chairCount: 2 },
        { id: 'table-two', typeKey: 'table-4', chairCount: 4 },
      ]),
    ]);

    expect(result).toEqual({ 'table-one': 2, 'table-two': 2 });
  });

  it('uses the four-seat capacity for sofas even when chairCount is lower', () => {
    expect(seatedGuestCounts([
      booking('seated', 4, [{ id: 'sofa', typeKey: 'booth-sofa', chairCount: 2 }]),
    ])).toEqual({ sofa: 4 });
  });
});
