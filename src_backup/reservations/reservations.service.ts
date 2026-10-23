import {
  BadRequestException, ConflictException, Injectable, NotFoundException,
} from '@nestjs/common';
import { Prisma, TableStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateReservationDto } from './dto/create-reservation.dto.js';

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

    const table = await this.prisma.table.findUnique({
      where: { table_id: dto.table_id },
    });
    if (!table) throw new NotFoundException('Table not found');
    if (table.status !== TableStatus.available) {
      throw new BadRequestException('This table is unavailable');
    }

    try {
      return await this.prisma.$transaction(async (tx) => {
        const date = new Date(`${dto.reservation_date}T00:00:00.000Z`);
        const start = new Date(`1970-01-01T${dto.start_time}:00.000Z`);
        const end = new Date(`1970-01-01T${dto.end_time}:00.000Z`);

        // First check: friendly early rejection. Existing booking overlaps if
        // it starts before we end AND ends after we start.
        const clash = await tx.reservation.findFirst({
          where: {
            table_id: dto.table_id,
            reservation_date: date,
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
            special_requests: dto.special_requests,
          },
          select: publicReservationSelect,
        });
      });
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