import { HotelReservationStatus } from '@prisma/client';
import { describe, expect, it, vi } from 'vitest';
import { HotelAvailabilityService } from './hotel-availability.service.js';
import {
  reservationRangesOverlap,
  roomBlockRangeOverlaps,
} from './hotel-availability.service.js';

describe('hotel availability date overlap rules', () => {
  it('does not overlap when one reservation checks out on the next check-in day', () => {
    expect(
      reservationRangesOverlap('2026-11-20', '2026-11-23', '2026-11-23', '2026-11-25'),
    ).toBe(false);
  });

  it('does overlap when reservation nights are shared', () => {
    expect(
      reservationRangesOverlap('2026-11-20', '2026-11-24', '2026-11-23', '2026-11-25'),
    ).toBe(true);
  });

  it('treats a room block end date as inclusive', () => {
    expect(
      roomBlockRangeOverlaps('2026-11-19', '2026-11-23', '2026-11-23', '2026-11-25'),
    ).toBe(true);
  });

  it('does not overlap a block that starts on the checkout date', () => {
    expect(
      roomBlockRangeOverlaps('2026-11-25', '2026-11-26', '2026-11-23', '2026-11-25'),
    ).toBe(false);
  });

  it('ignores cancelled, no-show, and checked-out reservations in availability queries', async () => {
    const prisma = { hotelRoom: { findMany: vi.fn().mockResolvedValue([]) } };
    const service = new HotelAvailabilityService(prisma as never);

    await service.findAvailableRooms({
      checkIn: '2099-11-23',
      checkOut: '2099-11-25',
    });

    expect(prisma.hotelRoom.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          reservations: {
            none: {
              reservation: {
                is: expect.objectContaining({
                  status: {
                    notIn: [
                      HotelReservationStatus.cancelled,
                      HotelReservationStatus.no_show,
                      HotelReservationStatus.checked_out,
                    ],
                  },
                  checkInDate: { lt: new Date('2099-11-25T00:00:00.000Z') },
                  checkOutDate: { gt: new Date('2099-11-23T00:00:00.000Z') },
                }),
              },
            },
          },
          blocks: {
            none: {
              startDate: { lt: new Date('2099-11-25T00:00:00.000Z') },
              endDate: { gte: new Date('2099-11-23T00:00:00.000Z') },
            },
          },
        }),
      }),
    );
  });

  it('includes room types without images in public availability search', async () => {
    const prisma = {
      hotelRoom: { findMany: vi.fn().mockResolvedValue([]) },
      roomType: { findMany: vi.fn().mockResolvedValue([]) },
    };
    const service = new HotelAvailabilityService(prisma as never);

    await service.findAvailableRoomTypes({
      checkIn: '2099-11-23',
      checkOut: '2099-11-25',
      adults: 1,
      children: 0,
    });

    expect(prisma.roomType.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          rooms: { some: expect.any(Object) },
        }),
      }),
    );
    const query = prisma.roomType.findMany.mock.calls[0][0];
    expect(query.where).not.toHaveProperty('maxAdults');
    expect(query.where).not.toHaveProperty('maxChildren');
  });
});
