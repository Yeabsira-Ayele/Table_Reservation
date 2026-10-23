import {
  BadRequestException, ConflictException, Injectable, NotFoundException,
} from '@nestjs/common';
import { Prisma, ReservationSource, ReservationStatus, TableStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateReservationDto } from './dto/create-reservation.dto.js';
import { LIVE_RESERVATION_STATUSES } from './reservation-status.js';
import { isTimeBetween } from './time-range.js';

const RESTAURANT_UTC_OFFSET = '+03:00';
const OVERLAP_MESSAGE =
  'This table is already reserved for part of that time range';

// What anonymous callers are allowed to see back.
const publicReservationSelect = {
  reservation_id: true,
  reservation_date: true,
  start_time: true,
  end_time: true,
  special_requests: true,
  table: { select: { table_id: true, name: true, seating_capacity: true } },
  customer: { select: { first_name: true, last_name: true } },
} satisfies Prisma.ReservationSelect;

@Injectable()
export class ReservationsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateReservationDto) {
    const startsAt = new Date(
      `${dto.reservation_date}T${dto.start_time}:00${RESTAURANT_UTC_OFFSET}`,
    );
    const endsAt = new Date(
      `${dto.reservation_date}T${dto.end_time}:00${RESTAURANT_UTC_OFFSET}`,
    );

    if (Number.isNaN(startsAt.getTime()) || Number.isNaN(endsAt.getTime())) {
      throw new BadRequestException('Invalid date or time');
    }
    if (endsAt.getTime() <= startsAt.getTime()) {
      throw new BadRequestException('end_time must be after start_time');
    }
    if (startsAt.getTime() <= Date.now()) {
      throw new BadRequestException('Reservation must be in the future');
    }

    const date = new Date(`${dto.reservation_date}T00:00:00.000Z`);

    // Independent reads: fetch together so a slow database link is waited on once.
    const [table, blackout, hours] = await Promise.all([
      this.prisma.table.findUnique({ where: { table_id: dto.table_id } }),
      this.prisma.blackoutDate.findUnique({ where: { date } }),
      this.prisma.openingHours.findUnique({ where: { day_of_week: date.getUTCDay() } }),
    ]);
    if (!table) throw new NotFoundException('Table not found');
    if (table.status !== TableStatus.available) {
      throw new BadRequestException('This table is unavailable');
    }
    if (dto.party_size > table.seating_capacity) {
      throw new BadRequestException('Party is larger than this table seats');
    }
    if (dto.party_size < table.min_capacity) {
      throw new BadRequestException('Party is smaller than this table minimum');
    }

    if (blackout) {
      throw new BadRequestException('The restaurant is closed on that date');
    }

    if (hours) {
      const open = hours.open_time.toISOString().slice(11, 16);
      const close = hours.close_time.toISOString().slice(11, 16);
      // close_time is the last seating time (inclusive).
      if (hours.is_closed || !isTimeBetween(dto.start_time, open, close)) {
        throw new BadRequestException('Outside opening hours');
      }
    }

    try {
      return await this.prisma.$transaction(async (tx) => {
        const start = new Date(`1970-01-01T${dto.start_time}:00.000Z`);
        const end = new Date(`1970-01-01T${dto.end_time}:00.000Z`);

        // First check: friendly early rejection. Existing booking overlaps if
        // it starts before we end AND ends after we start.
        const clash = await tx.reservation.findFirst({
          where: {
            table_id: dto.table_id,
            reservation_date: date,
            status: { in: LIVE_RESERVATION_STATUSES },
            start_time: { lt: end },
            end_time: { gt: start },
          },
          select: { reservation_id: true },
        });
        if (clash) throw new ConflictException(OVERLAP_MESSAGE);

        // Find by phone, or create. update is empty on purpose.
        const customer = await tx.customer.upsert({
          where: { phone_number: dto.phone_number },
          update: {},
          create: {
            first_name: dto.first_name,
            last_name: dto.last_name,
            phone_number: dto.phone_number,
            email: dto.email,
          },
        });

        // Second check: the database exclusion constraint. This is the real
        // guarantee when two requests race past the check above.
        return tx.reservation.create({
          data: {
            customer_id: customer.customer_id,
            table_id: dto.table_id,
            reservation_date: date,
            start_time: start,
            end_time: end,
            party_size: dto.party_size,
            source: ReservationSource.web,
            status: ReservationStatus.confirmed,
            special_requests: dto.special_requests,
          },
          select: publicReservationSelect,
        });
      }, { maxWait: 10_000, timeout: 20_000 });
    } catch (error) {
      // Exclusion constraint violation (SQLSTATE 23P01) is not a known Prisma code.
      if (
        error instanceof Prisma.PrismaClientUnknownRequestError &&
        error.message.includes('reservations_no_overlap')
      ) {
        throw new ConflictException(OVERLAP_MESSAGE);
      }
      throw error;
    }
  }

  findAll() {
    return this.prisma.reservation.findMany({
      include: { customer: true, table: true },
      orderBy: [{ reservation_date: 'asc' }, { start_time: 'asc' }],
    });
  }

  async findOne(id: number) {
    const reservation = await this.prisma.reservation.findUnique({
      where: { reservation_id: id },
      include: { customer: true, table: true },
    });
    if (!reservation) throw new NotFoundException('Reservation not found');
    return reservation;
  }
}