import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  BookingMode,
  ItemCategory,
  ItemStatus,
  Prisma,
  ReservationStatus,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateReservationDto } from './dto/create-reservation.dto.js';
import { LIVE_RESERVATION_STATUSES } from './reservation-status.js';
import { isTimeBetween } from './time-range.js';

const RESTAURANT_UTC_OFFSET = '+03:00';
const OVERLAP_MESSAGE =
  'One or more selected items are already reserved for part of that time range';

const publicBookingSelect = {
  id: true,
  mode: true,
  guestName: true,
  guestPhone: true,
  guestEmail: true,
  partySize: true,
  date: true,
  startTime: true,
  endTime: true,
  status: true,
  createdAt: true,
  specialRequests: true,
  items: {
    select: {
      item: { select: { id: true, name: true, chairCount: true } },
    },
  },
} satisfies Prisma.BookingGroupSelect;

const asTime = (time: string) => new Date(`1970-01-01T${time}:00.000Z`);

@Injectable()
export class ReservationsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateReservationDto) {
    if (new Set(dto.item_ids).size !== dto.item_ids.length) {
      throw new BadRequestException('item_ids must be unique');
    }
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
    const [items, blackout, hours] = await Promise.all([
      this.prisma.item.findMany({
        where: {
          id: { in: dto.item_ids },
          category: { in: [ItemCategory.SEATING, ItemCategory.SEAT] },
          retiredAt: null,
        },
      }),
      this.prisma.blackoutDate.findUnique({ where: { date } }),
      this.prisma.openingHours.findUnique({ where: { day_of_week: date.getUTCDay() } }),
    ]);
    if (items.length !== dto.item_ids.length) {
      throw new NotFoundException('One or more bookable items were not found');
    }
    if (items.some((item) => item.status !== ItemStatus.AVAILABLE)) {
      throw new BadRequestException('One or more selected items are unavailable');
    }
    const capacity = items.reduce(
      (total, item) => total + (item.chairCount ?? 1),
      0,
    );
    if (dto.party_size > capacity) {
      throw new BadRequestException('Party is larger than the selected items can seat');
    }
    if (blackout) {
      throw new BadRequestException('The restaurant is closed on that date');
    }
    if (hours) {
      const open = hours.open_time.toISOString().slice(11, 16);
      const close = hours.close_time.toISOString().slice(11, 16);
      if (hours.is_closed || !isTimeBetween(dto.start_time, open, close)) {
        throw new BadRequestException('Outside opening hours');
      }
    }

    try {
      return await this.prisma.$transaction(
        async (tx) => {
          const clashes = await tx.bookingItem.findMany({
            where: {
              itemId: { in: dto.item_ids },
              date,
              startTime: { lt: asTime(dto.end_time) },
              endTime: { gt: asTime(dto.start_time) },
              group: { status: { in: LIVE_RESERVATION_STATUSES } },
            },
            select: { itemId: true },
          });
          if (clashes.length) throw new ConflictException(OVERLAP_MESSAGE);

          return tx.bookingGroup.create({
            data: {
              mode: dto.item_ids.length === 1 ? BookingMode.SOLO : BookingMode.GROUP,
              guestName: `${dto.first_name.trim()} ${dto.last_name.trim()}`.trim(),
              guestPhone: dto.phone_number,
              guestEmail: dto.email,
              partySize: dto.party_size,
              date,
              startTime: asTime(dto.start_time),
              endTime: asTime(dto.end_time),
              specialRequests: dto.special_requests,
              status: ReservationStatus.confirmed,
              items: {
                create: dto.item_ids.map((itemId) => ({
                  itemId,
                  date,
                  startTime: asTime(dto.start_time),
                  endTime: asTime(dto.end_time),
                })),
              },
            },
            select: publicBookingSelect,
          });
        },
        {
          isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
          maxWait: 10_000,
          timeout: 20_000,
        },
      );
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2034'
      ) {
        throw new ConflictException(OVERLAP_MESSAGE);
      }
      throw error;
    }
  }

  findAll() {
    return this.prisma.bookingGroup.findMany({
      include: { items: { include: { item: true } } },
      orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
    });
  }

  async findOne(id: string) {
    const booking = await this.prisma.bookingGroup.findUnique({
      where: { id },
      include: { items: { include: { item: true } } },
    });
    if (!booking) throw new NotFoundException('Booking group not found');
    return booking;
  }
}
