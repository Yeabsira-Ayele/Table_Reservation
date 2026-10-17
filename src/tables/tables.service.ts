

import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { TableStatus } from '@prisma/client';
import {
  TimeRange,
  dbTimeToHHmm,
  rangesOverlap,
} from '../reservations/time-range.js';

@Injectable()
export class TablesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: {
    name: string;
    seating_capacity: number;
    status?: TableStatus;
  }) {
    if (!data.name?.trim()) {
      throw new BadRequestException('Table name is required');
    }

    if (
      !Number.isInteger(data.seating_capacity) ||
      data.seating_capacity < 1
    ) {
      throw new BadRequestException(
        'Seating capacity must be a positive integer',
      );
    }

    return this.prisma.table.create({
      data: {
        name: data.name.trim(),
        seating_capacity: data.seating_capacity,
        status: data.status ?? TableStatus.available,
      },
    });
  }

  // Public: which tables are free for the whole requested time range.
  // Returns only yes/no and booked time ranges, never who booked.
  async availability(date: string, startTime: string, endTime: string) {
    if (endTime <= startTime) {
      throw new BadRequestException('end_time must be after start_time');
    }
    const requested = { start: startTime, end: endTime };

    const [tables, booked] = await Promise.all([
      this.prisma.table.findMany({ orderBy: { table_id: 'asc' } }),
      this.prisma.reservation.findMany({
        where: { reservation_date: new Date(`${date}T00:00:00.000Z`) },
        select: { table_id: true, start_time: true, end_time: true },
      }),
    ]);

    const rangesByTable = new Map<number, TimeRange[]>();
    for (const r of booked) {
      const range = {
        start: dbTimeToHHmm(r.start_time),
        end: dbTimeToHHmm(r.end_time),
      };
      rangesByTable.set(r.table_id, [
        ...(rangesByTable.get(r.table_id) ?? []),
        range,
      ]);
    }

    return tables.map((t) => {
      const ranges = (rangesByTable.get(t.table_id) ?? []).sort((a, b) =>
        a.start.localeCompare(b.start),
      );
      return {
        table_id: t.table_id,
        name: t.name,
        seating_capacity: t.seating_capacity,
        status: t.status,
        booked_ranges: ranges,
        available:
          t.status === TableStatus.available &&
          !ranges.some((r) => rangesOverlap(r, requested)),
      };
    });
  }

  async findAll() {
    return this.prisma.table.findMany({
      orderBy: { table_id: 'asc' },
    });
  }

  async findOne(id: number) {
    const table = await this.prisma.table.findUnique({
      where: { table_id: id },
    });

    if (!table) {
      throw new NotFoundException('Table not found');
    }

    return table;
  }

  async update(
    id: number,
    data: {
      name?: string;
      seating_capacity?: number;
      status?: TableStatus;
    },
  ) {
    await this.findOne(id);

    if (data.name !== undefined && !data.name.trim()) {
      throw new BadRequestException('Table name cannot be empty');
    }

    if (
      data.seating_capacity !== undefined &&
      (!Number.isInteger(data.seating_capacity) ||
        data.seating_capacity < 1)
    ) {
      throw new BadRequestException(
        'Seating capacity must be a positive integer',
      );
    }

    return this.prisma.table.update({
      where: { table_id: id },
      data: {
        ...data,
        ...(data.name !== undefined
          ? { name: data.name.trim() }
          : {}),
      },
    });
  }

  async remove(id: number) {
    await this.findOne(id);

    const reservationCount = await this.prisma.reservation.count({
      where: { table_id: id },
    });

    if (reservationCount > 0) {
      throw new BadRequestException(
        'Cannot delete a table with existing reservations. Mark it unavailable instead.',
      );
    }

    return this.prisma.table.delete({
      where: { table_id: id },
    });
  }
}
