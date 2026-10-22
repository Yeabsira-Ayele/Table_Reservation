import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, ReservationStatus, TableStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { LIVE_RESERVATION_STATUSES } from '../reservations/reservation-status.js';
import {
  TimeRange,
  dbTimeToHHmm,
  rangesOverlap,
} from '../reservations/time-range.js';

export type TableState =
  | 'available'
  | 'reserved'
  | 'occupied'
  | 'too_small'
  | 'unavailable';

// Floor-plan fields anyone may see. No customer or audit data.
const publicTableSelect = {
  table_id: true,
  name: true,
  category: true,
  shape: true,
  seating_capacity: true,
  min_capacity: true,
  width: true,
  depth: true,
  radius: true,
  pos_x: true,
  pos_z: true,
  rotation: true,
  status: true,
  zone: { select: { zone_id: true, name: true, area_type: true } },
} satisfies Prisma.TableSelect;

@Injectable()
export class TablesService {
  constructor(private readonly prisma: PrismaService) {}

  // Public: which tables are free for the whole requested time range.
  // Returns the layout, a per-table state and booked time ranges, never who booked.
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

    const [tables, booked] = await Promise.all([
      this.prisma.table.findMany({
        orderBy: { table_id: 'asc' },
        select: publicTableSelect,
      }),
      // Only live bookings hold a table; cancelled / completed / no-show do not.
      this.prisma.reservation.findMany({
        where: {
          reservation_date: new Date(`${date}T00:00:00.000Z`),
          status: { in: LIVE_RESERVATION_STATUSES },
        },
        select: {
          table_id: true,
          status: true,
          start_time: true,
          end_time: true,
        },
      }),
    ]);

    const bookingsByTable = new Map<
      number,
      { range: TimeRange; status: ReservationStatus }[]
    >();
    for (const r of booked) {
      bookingsByTable.set(r.table_id, [
        ...(bookingsByTable.get(r.table_id) ?? []),
        {
          range: {
            start: dbTimeToHHmm(r.start_time),
            end: dbTimeToHHmm(r.end_time),
          },
          status: r.status,
        },
      ]);
    }

    return tables.map((t) => {
      const bookings = (bookingsByTable.get(t.table_id) ?? []).sort((a, b) =>
        a.range.start.localeCompare(b.range.start),
      );
      const clashing = bookings.filter((b) =>
        rangesOverlap(b.range, requested),
      );

      let state: TableState;
      if (t.status !== TableStatus.available) {
        state = 'unavailable';
      } else if (
        partySize !== undefined &&
        (partySize > t.seating_capacity || partySize < t.min_capacity)
      ) {
        state = 'too_small';
      } else if (clashing.some((b) => b.status === ReservationStatus.seated)) {
        state = 'occupied';
      } else if (clashing.length > 0) {
        state = 'reserved';
      } else {
        state = 'available';
      }

      return {
        ...t,
        booked_ranges: bookings.map((b) => b.range),
        state,
        available: state === 'available',
      };
    });
  }

  // Public floor plan (layout only). Table writes live in AdminService.
  async findAll() {
    return this.prisma.table.findMany({
      orderBy: { table_id: 'asc' },
      select: publicTableSelect,
    });
  }

  // Full row, for logged-in admins.
  async findOne(id: number) {
    const table = await this.prisma.table.findUnique({
      where: { table_id: id },
      include: { zone: true },
    });

    if (!table) {
      throw new NotFoundException('Table not found');
    }

    return table;
  }
}