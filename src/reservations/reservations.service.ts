import {
  BadRequestException, ConflictException, Injectable, NotFoundException,
} from '@nestjs/common';
import { Prisma, TableStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateReservationDto } from './dto/create-reservation.dto.js';

// Set this to your restaurant's UTC offset so the "in the past" check is correct.
const RESTAURANT_UTC_OFFSET = '+03:00';

// What anonymous callers are allowed to see back.
const publicReservationSelect = {
  reservation_id: true,
  reservation_date: true,
  reservation_time: true,
  special_requests: true,
  table: { select: { table_id: true, name: true, seating_capacity: true } },
  customer: { select: { first_name: true, last_name: true } },
} satisfies Prisma.ReservationSelect;

@Injectable()
export class ReservationsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateReservationDto) {
    const startsAt = new Date(
      `${dto.reservation_date}T${dto.reservation_time}:00${RESTAURANT_UTC_OFFSET}`,
    );
    if (Number.isNaN(startsAt.getTime())) {
      throw new BadRequestException('Invalid date or time');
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
        // Find by phone, or create. update is empty on purpose (see note below).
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

        return tx.reservation.create({
          data: {
            customer_id: customer.customer_id,
            table_id: dto.table_id,
            reservation_date: new Date(`${dto.reservation_date}T00:00:00.000Z`),
            reservation_time: new Date(`1970-01-01T${dto.reservation_time}:00.000Z`),
            special_requests: dto.special_requests,
          },
          select: publicReservationSelect,
        });
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'This table is already reserved for that date and time',
        );
      }
      throw error;
    }
  }

  findAll() {
    return this.prisma.reservation.findMany({
      include: { customer: true, table: true },
      orderBy: [{ reservation_date: 'asc' }, { reservation_time: 'asc' }],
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