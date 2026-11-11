import type { AdminBooking } from '@/types/admin';

const FOUR_GUEST_SEATING_TYPES = new Set(['sofa', 'booth-sofa', 'curved-booth']);

function seatingCapacity(typeKey: string, chairCount: number | null): number {
  if (FOUR_GUEST_SEATING_TYPES.has(typeKey)) return 4;
  return Math.max(1, chairCount ?? 1);
}

export function seatedGuestCounts(
  bookings: readonly AdminBooking[],
): Readonly<Record<string, number>> {
  const counts = new Map<string, number>();
  for (const booking of bookings) {
    if (booking.status !== 'seated') continue;
    let remaining = Math.max(0, Math.floor(booking.partySize));
    for (const { item } of booking.items) {
      if (remaining === 0) break;
      const capacity = seatingCapacity(item.typeKey, item.chairCount);
      const occupied = Math.min(remaining, capacity);
      counts.set(item.id, Math.min(capacity, (counts.get(item.id) ?? 0) + occupied));
      remaining -= occupied;
    }
  }
  return Object.fromEntries(counts);
}
