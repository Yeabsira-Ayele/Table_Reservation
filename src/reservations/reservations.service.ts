import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  BookingMode,
  ItemStatus,
  Prisma,
  ReservationStatus,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateReservationDto } from './dto/create-reservation.dto.js';
import { LIVE_RESERVATION_STATUSES } from './reservation-status.js';
import { isTimeBetween } from './time-range.js';
import { BOOKABLE_CATEGORIES } from '../catalog/bookable-categories.js';
import { bookingCapacity } from '../catalog/item-catalog.js';
import { SettingsService } from '../settings/settings.service.js';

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
  constructor(
    private readonly prisma: PrismaService,
    private readonly settings: SettingsService,
  ) {}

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
    if (dto.mode === BookingMode.SOLO && dto.item_ids.length !== 1) {
      throw new BadRequestException('mode does not match the selected item count');
    }
    const limits = await this.settings.get();
    if (dto.item_ids.length > limits.maxItemsPerGroup) {
      throw new BadRequestException('Too many items for one booking group');
    }
    if (dto.party_size > limits.maxGuestsPerGroup) {
      throw new BadRequestException('Too many guests for one booking group');
    }
    if (startsAt.getTime() <= Date.now()) {
      throw new BadRequestException('Reservation must be in the future');
    }

    const date = new Date(`${dto.reservation_date}T00:00:00.000Z`);
    const [items, blackout, hours] = await Promise.all([
      this.prisma.item.findMany({
        where: {
          id: { in: dto.item_ids },
          category: { in: [...BOOKABLE_CATEGORIES] },
          retiredAt: null,
        },
        include: { parent: { select: { status: true } } },
      }),
      this.prisma.blackoutDate.findUnique({ where: { date } }),
      this.prisma.openingHours.findUnique({ where: { day_of_week: date.getUTCDay() } }),
    ]);
    if (items.length !== dto.item_ids.length) {
      throw new NotFoundException('One or more bookable items were not found');
    }
    if (
      items.some(
        (item) =>
          item.status !== ItemStatus.AVAILABLE ||
          item.parent?.status === ItemStatus.UNAVAILABLE,
      )
    ) {
      throw new BadRequestException('One or more selected items are unavailable');
    }
    const capacity = items.reduce(
      (total, item) => total + bookingCapacity(item.typeKey, item.chairCount),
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
      if (
        hours.is_closed ||
        !isTimeBetween(dto.start_time, open, close) ||
        !isTimeBetween(dto.end_time, open, close)
      ) {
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
          if (clashes.length) {
            const conflictingItemIds = [...new Set(clashes.map(({ itemId }) => itemId))];
            const itemNames = new Map(items.map(({ id, name }) => [id, name]));
            throw new ConflictException({
              message: OVERLAP_MESSAGE,
              conflictingItemIds,
              ...(conflictingItemIds.length
                ? {
                    conflictingItems: conflictingItemIds.map((id) => ({
                      id,
                      name: itemNames.get(id),
                    })),
                  }
                : {}),
            });
          }

          const guestName = `${dto.first_name.trim()} ${dto.last_name.trim()}`.trim();
          const guestPhone = dto.phone_number.trim();
          const customer = await tx.customer.upsert({
            where: { phone: guestPhone },
            create: {
                name: guestName,
                phone: guestPhone,
                email: dto.email,
            },
            update: {
                name: guestName,
                ...(dto.email ? { email: dto.email } : {}),
            },
            select: { id: true },
          });

          return tx.bookingGroup.create({
            data: {
                mode: dto.mode ?? (dto.item_ids.length === 1 ? BookingMode.SOLO : BookingMode.GROUP),
                guestName,
                guestPhone,
                guestEmail: dto.email,
                partySize: dto.party_size,
                date,
                startTime: asTime(dto.start_time),
                endTime: asTime(dto.end_time),
                specialRequests: dto.special_requests,
                status: ReservationStatus.confirmed,
                customer: { connect: { id: customer.id } },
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
        throw new ConflictException({ message: OVERLAP_MESSAGE, conflictingItemIds: [] });
      }
      if (this.isExclusionConstraintError(error)) {
        throw new ConflictException({ message: OVERLAP_MESSAGE, conflictingItemIds: [] });
      }
      throw error;
    }
  }

  async seatedGuests(date: string): Promise<Record<string, number>> {
    const bookings = await this.prisma.bookingGroup.findMany({
      where: {
        date: new Date(`${date}T00:00:00.000Z`),
        status: ReservationStatus.seated,
      },
      select: {
        partySize: true,
        items: {
          select: {
            item: { select: { id: true, typeKey: true, chairCount: true } },
          },
        },
      },
    });
    const counts = new Map<string, number>();
    for (const booking of bookings) {
      let remaining = booking.partySize;
      for (const { item } of booking.items) {
        if (remaining <= 0) break;
        const capacity = bookingCapacity(item.typeKey, item.chairCount);
        const seated = Math.min(remaining, capacity);
        counts.set(item.id, Math.min(capacity, (counts.get(item.id) ?? 0) + seated));
        remaining -= seated;
      }
    }
    return Object.fromEntries(counts);
  }

  private isExclusionConstraintError(error: unknown): boolean {
    if (!(error instanceof Prisma.PrismaClientKnownRequestError)) return false;
    const detail = [
      error.message,
      error.meta?.['database_error'],
      error.meta?.['code'],
      error.meta?.['constraint'],
    ]
      .filter((value): value is string => typeof value === 'string')
      .join(' ')
      .toLowerCase();
    return (
      detail.includes('23p01') ||
      detail.includes('exclusion constraint') ||
      detail.includes('reservations_no_overlap')
    );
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
