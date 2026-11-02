import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ItemCategory, ItemStatus, Prisma, ReservationStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { LIVE_RESERVATION_STATUSES } from '../reservations/reservation-status.js';
import {
  dbTimeToHHmm,
  rangesOverlap,
  type TimeRange,
} from '../reservations/time-range.js';

export type TableState =
  | 'available'
  | 'reserved'
  | 'occupied'
  | 'too_small'
  | 'unavailable';

const publicItemSelect = {
  id: true,
  typeKey: true,
  category: true,
  name: true,
  posX: true,
  posZ: true,
  elevation: true,
  rotation: true,
  width: true,
  depth: true,
  height: true,
  chairCount: true,
  shape: true,
  status: true,
  variant: true,
  color: true,
} satisfies Prisma.ItemSelect;

@Injectable()
export class TablesService {
  constructor(private readonly prisma: PrismaService) {}

  async availability(
    date: string,
    startTime: string,
    endTime: string,
    partySize?: number,
  ) {
    if (endTime <= startTime) {
      throw new BadRequestException('end_time must be after start_time');
    }
    const requested = { start: startTime, end: endTime };
    const dateValue = new Date(`${date}T00:00:00.000Z`);
    const [items, bookings] = await Promise.all([
      this.prisma.item.findMany({
        where: {
          category: ItemCategory.SEATING,
          retiredAt: null,
        },
        orderBy: { createdAt: 'asc' },
        select: publicItemSelect,
      }),
      this.prisma.bookingItem.findMany({
        where: {
          date: dateValue,
          group: { status: { in: LIVE_RESERVATION_STATUSES } },
        },
        select: {
          itemId: true,
          startTime: true,
          endTime: true,
          group: { select: { status: true } },
        },
      }),
    ]);

    const bookingsByItem = new Map<
      string,
      { range: TimeRange; status: ReservationStatus }[]
    >();
    for (const booking of bookings) {
      const current = bookingsByItem.get(booking.itemId) ?? [];
      current.push({
        range: {
          start: dbTimeToHHmm(booking.startTime),
          end: dbTimeToHHmm(booking.endTime),
        },
        status: booking.group.status,
      });
      bookingsByItem.set(booking.itemId, current);
    }

    return items.map((item) => {
      const itemBookings = (bookingsByItem.get(item.id) ?? []).sort((a, b) =>
        a.range.start.localeCompare(b.range.start),
      );
      const clashing = itemBookings.filter((booking) =>
        rangesOverlap(booking.range, requested),
      );
      let state: TableState;
      if (item.status !== ItemStatus.AVAILABLE) {
        state = 'unavailable';
      } else if (partySize !== undefined && partySize > (item.chairCount ?? 1)) {
        state = 'too_small';
      } else if (clashing.some((booking) => booking.status === ReservationStatus.seated)) {
        state = 'occupied';
      } else if (clashing.length) {
        state = 'reserved';
      } else {
        state = 'available';
      }
      return {
        ...item,
        booked_ranges: itemBookings.map((booking) => booking.range),
        state,
        available: state === 'available',
      };
    });
  }

  findAll() {
    return this.prisma.item.findMany({
      where: { category: ItemCategory.SEATING, retiredAt: null },
      orderBy: { createdAt: 'asc' },
      select: publicItemSelect,
    });
  }

  async findOne(id: string) {
    const item = await this.prisma.item.findUnique({
      where: { id },
      include: { children: true },
    });
    if (!item || item.category !== ItemCategory.SEATING || item.retiredAt) {
      throw new NotFoundException('Seating item not found');
    }
    return item;
  }
}
