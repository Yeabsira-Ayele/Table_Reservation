import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  AdminRole,
  HotelReservationStatus,
  HotelRoomStatus,
  Prisma,
} from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import {
  CreateHotelRoomBlockDto,
  HotelAvailabilityQueryDto,
  HotelRoomBlocksQueryDto,
} from './dto/availability.dto.js';
import { publicRoomTypeWhere } from '../room-types/public-room-type-visibility.js';

const INACTIVE_RESERVATION_STATUSES = [
  HotelReservationStatus.cancelled,
  HotelReservationStatus.no_show,
  HotelReservationStatus.checked_out,
];

const ACTIVE_RESERVATION_STATUSES = [
  HotelReservationStatus.pending,
  HotelReservationStatus.confirmed,
  HotelReservationStatus.checked_in,
];

const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const ROOM_NOT_FOUND = 'Hotel room not found';

type StayDates = { checkIn: Date; checkOut: Date; nights: number };

export type FindAvailableRoomsInput = HotelAvailabilityQueryDto;

export type FindAvailableRoomTypesInput = {
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  amenityIds?: string[];
};

export function reservationRangesOverlap(
  existingCheckIn: string,
  existingCheckOut: string,
  checkIn: string,
  checkOut: string,
): boolean {
  return existingCheckIn < checkOut && existingCheckOut > checkIn;
}

export function roomBlockRangeOverlaps(
  blockStart: string,
  blockEnd: string,
  checkIn: string,
  checkOut: string,
): boolean {
  return blockStart < checkOut && blockEnd >= checkIn;
}

@Injectable()
export class HotelAvailabilityService {
  constructor(private readonly prisma: PrismaService) {}

  async findAvailableRooms(input: FindAvailableRoomsInput) {
    const dates = this.validateStay(input.checkIn, input.checkOut);
    return this.prisma.hotelRoom.findMany({
      where: this.availableRoomWhere(dates, input.roomTypeId),
      orderBy: { roomNumber: 'asc' },
      include: {
        roomType: {
          select: {
            id: true,
            name: true,
            maxAdults: true,
            maxChildren: true,
            basePrice: true,
          },
        },
      },
    });
  }

  async findAvailableRoomTypes(input: FindAvailableRoomTypesInput) {
    const dates = this.validateStay(input.checkIn, input.checkOut);
    if (!Number.isInteger(input.adults) || input.adults < 1) {
      throw new BadRequestException('adults must be an integer greater than zero');
    }
    if (!Number.isInteger(input.children) || input.children < 0) {
      throw new BadRequestException('children must be a non-negative integer');
    }
    if (input.amenityIds?.some((id) => !this.isUuid(id))) {
      throw new BadRequestException('amenityIds must contain valid UUIDs');
    }

    const availableRoomWhere = this.availableRoomWhere(dates);
    const amenityFilters = (input.amenityIds ?? []).map((amenityId) => ({
      amenities: {
        some: { amenityId, amenity: { isActive: true } },
      },
    }));
    const roomTypes = await this.prisma.roomType.findMany({
      where: publicRoomTypeWhere({
        rooms: { some: availableRoomWhere },
        ...(amenityFilters.length ? { AND: amenityFilters } : {}),
      }),
      orderBy: { name: 'asc' },
      include: {
        amenities: {
          where: { amenity: { isActive: true } },
          include: { amenity: true },
        },
        _count: { select: { rooms: { where: availableRoomWhere } } },
      },
    });

    return roomTypes.map(({ basePrice, amenities, _count, ...roomType }) => ({
      ...roomType,
      basePrice: basePrice.toFixed(2),
      totalPrice: basePrice.mul(dates.nights).toFixed(2),
      availableCount: _count.rooms,
      amenities: amenities.map(({ amenity }) => amenity),
    }));
  }

  /**
   * Call only inside a Prisma transaction configured with Serializable isolation.
   */
  async assertRoomsAvailable(
    tx: Prisma.TransactionClient,
    roomIds: string[],
    checkIn: string,
    checkOut: string,
    excludeReservationId?: string,
  ): Promise<void> {
    const dates = this.validateStay(checkIn, checkOut);
    const uniqueIds = [...new Set(roomIds)];
    if (!uniqueIds.length) return;

    const rooms = await tx.hotelRoom.findMany({
      where: { id: { in: uniqueIds } },
      select: {
        id: true,
        roomNumber: true,
        status: true,
        reservations: {
          where: {
            reservation: {
              is: this.reservationOverlapWhere(dates, excludeReservationId),
            },
          },
          select: {
            reservation: {
              select: {
                id: true,
                bookingReference: true,
                checkInDate: true,
                checkOutDate: true,
                status: true,
              },
            },
          },
        },
        blocks: {
          where: this.roomBlockOverlapWhere(dates),
          select: { id: true, startDate: true, endDate: true, reason: true },
        },
      },
    });
    const roomsById = new Map(rooms.map((room) => [room.id, room]));
    const missingIds = uniqueIds.filter((roomId) => !roomsById.has(roomId));
    if (missingIds.length) {
      throw new NotFoundException({ message: ROOM_NOT_FOUND, roomIds: missingIds });
    }

    const unavailable = rooms.flatMap((room) => {
      const reasons = [
        ...(room.status !== HotelRoomStatus.AVAILABLE ? ['room_status'] : []),
        ...(room.reservations.length ? ['reservation'] : []),
        ...(room.blocks.length ? ['block'] : []),
      ];
      return reasons.length
        ? [
            {
              roomId: room.id,
              roomNumber: room.roomNumber,
              reasons,
              reservations: room.reservations.map(({ reservation }) => reservation),
              blocks: room.blocks,
            },
          ]
        : [];
    });
    if (unavailable.length) {
      throw new ConflictException({
        message: 'One or more requested rooms are unavailable for these dates',
        rooms: unavailable,
      });
    }
  }

  async getCalendar(month: string) {
    const { monthStart, monthEnd, dates } = this.calendarDates(month);
    const rooms = await this.prisma.hotelRoom.findMany({
      orderBy: { roomNumber: 'asc' },
      select: {
        id: true,
        roomNumber: true,
        floor: true,
        status: true,
        roomType: { select: { id: true, name: true } },
        reservations: {
          where: {
            reservation: {
              is: {
                status: { in: ACTIVE_RESERVATION_STATUSES },
                checkInDate: { lt: monthEnd },
                checkOutDate: { gt: monthStart },
              },
            },
          },
          select: {
            reservation: {
              select: {
                id: true,
                bookingReference: true,
                checkInDate: true,
                checkOutDate: true,
                status: true,
              },
            },
          },
        },
        blocks: {
          where: { startDate: { lt: monthEnd }, endDate: { gte: monthStart } },
          select: { id: true, startDate: true, endDate: true, reason: true },
        },
      },
    });

    return {
      month,
      dates,
      rooms: rooms.map(({ reservations, blocks, ...room }) => ({
        ...room,
        days: dates.map((date) => {
          const nextDate = this.addDays(date, 1);
          const reservation = reservations
            .map(({ reservation: item }) => item)
            .find((item) =>
              reservationRangesOverlap(
                this.dateString(item.checkInDate),
                this.dateString(item.checkOutDate),
                date,
                this.dateString(nextDate),
              ),
            );
          const block = blocks.find((item) =>
            roomBlockRangeOverlaps(
              this.dateString(item.startDate),
              this.dateString(item.endDate),
              date,
              this.dateString(nextDate),
            ),
          );
          const state =
            reservation
              ? 'reserved'
              : room.status !== HotelRoomStatus.AVAILABLE || block
                ? 'blocked'
                : 'free';
          return {
            date,
            state,
            ...(reservation ? { reservation } : {}),
            ...(block ? { block } : {}),
          };
        }),
      })),
    };
  }

  async createBlock(adminId: number, dto: CreateHotelRoomBlockDto) {
    await this.assertCanManage(adminId);
    const startDate = this.parseDate(dto.startDate, 'startDate');
    const endDate = this.parseDate(dto.endDate, 'endDate');
    if (endDate < startDate) {
      throw new BadRequestException('endDate must be on or after startDate');
    }

    try {
      return await this.prisma.$transaction(
        async (tx) => {
          await this.lockRoom(tx, dto.roomId);
          const conflictingRooms = await tx.reservationRoom.findMany({
            where: {
              roomId: dto.roomId,
              reservation: {
                is: this.reservationBlockOverlapWhere(startDate, endDate),
              },
            },
            select: {
              reservation: {
                select: {
                  id: true,
                  bookingReference: true,
                  checkInDate: true,
                  checkOutDate: true,
                  status: true,
                },
              },
            },
          });
          if (conflictingRooms.length) {
            throw new ConflictException({
              message: 'This room block overlaps active reservations',
              conflictingReservations: conflictingRooms.map(({ reservation }) => reservation),
            });
          }

          const block = await tx.roomBlock.create({
            data: {
              roomId: dto.roomId,
              startDate,
              endDate,
              reason: dto.reason ?? null,
            },
            include: { room: { select: { id: true, roomNumber: true } } },
          });
          await this.audit(tx, adminId, 'hotel_room_block.create', block.id, {
            roomId: block.roomId,
            startDate: dto.startDate,
            endDate: dto.endDate,
            reason: block.reason,
          });
          return block;
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
    } catch (error) {
      if (this.isPrismaError(error, 'P2034')) {
        throw new ConflictException('Reservations changed concurrently; retry creating the block');
      }
      throw error;
    }
  }

  listBlocks(query: HotelRoomBlocksQueryDto) {
    const startDate = query.startDate
      ? this.parseDate(query.startDate, 'startDate')
      : undefined;
    const endDate = query.endDate ? this.parseDate(query.endDate, 'endDate') : undefined;
    if (startDate && endDate && endDate < startDate) {
      throw new BadRequestException('endDate must be on or after startDate');
    }
    return this.prisma.roomBlock.findMany({
      where: {
        ...(query.roomId ? { roomId: query.roomId } : {}),
        ...(startDate ? { endDate: { gte: startDate } } : {}),
        ...(endDate ? { startDate: { lte: endDate } } : {}),
      },
      orderBy: [{ startDate: 'asc' }, { roomId: 'asc' }],
      include: { room: { select: { id: true, roomNumber: true } } },
    });
  }

  async deleteBlock(adminId: number, id: string) {
    await this.assertCanManage(adminId);
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.roomBlock.findUnique({ where: { id } });
      if (!existing) throw new NotFoundException('Room block not found');
      const block = await tx.roomBlock.delete({ where: { id } });
      await this.audit(tx, adminId, 'hotel_room_block.delete', id, {
        roomId: existing.roomId,
        startDate: this.dateString(existing.startDate),
        endDate: this.dateString(existing.endDate),
        reason: existing.reason,
      });
      return { id: block.id, deleted: true };
    });
  }

  arrivals(date: string) {
    const checkInDate = this.parseDate(date, 'date');
    return this.prisma.hotelReservation.findMany({
      where: { checkInDate, status: HotelReservationStatus.confirmed },
      orderBy: [{ checkInDate: 'asc' }, { bookingReference: 'asc' }],
      include: {
        customer: { select: { name: true, phone: true, email: true } },
        rooms: {
          include: { room: { select: { id: true, roomNumber: true, floor: true } } },
        },
      },
    });
  }

  departures(date: string) {
    const checkOutDate = this.parseDate(date, 'date');
    return this.prisma.hotelReservation.findMany({
      where: { checkOutDate, status: HotelReservationStatus.checked_in },
      orderBy: [{ checkOutDate: 'asc' }, { bookingReference: 'asc' }],
      include: {
        customer: { select: { name: true, phone: true, email: true } },
        rooms: {
          include: { room: { select: { id: true, roomNumber: true, floor: true } } },
        },
      },
    });
  }

  private availableRoomWhere(
    dates: StayDates,
    roomTypeId?: string,
  ): Prisma.HotelRoomWhereInput {
    return {
      status: HotelRoomStatus.AVAILABLE,
      ...(roomTypeId ? { roomTypeId } : {}),
      reservations: {
        none: { reservation: { is: this.reservationOverlapWhere(dates) } },
      },
      blocks: { none: this.roomBlockOverlapWhere(dates) },
    };
  }

  private reservationOverlapWhere(
    dates: StayDates,
    excludeReservationId?: string,
  ): Prisma.HotelReservationWhereInput {
    return {
      status: { notIn: INACTIVE_RESERVATION_STATUSES },
      checkInDate: { lt: dates.checkOut },
      checkOutDate: { gt: dates.checkIn },
      ...(excludeReservationId ? { id: { not: excludeReservationId } } : {}),
    };
  }

  private roomBlockOverlapWhere(dates: StayDates): Prisma.RoomBlockWhereInput {
    return { startDate: { lt: dates.checkOut }, endDate: { gte: dates.checkIn } };
  }

  private reservationBlockOverlapWhere(
    startDate: Date,
    endDate: Date,
  ): Prisma.HotelReservationWhereInput {
    return {
      status: { notIn: INACTIVE_RESERVATION_STATUSES },
      checkInDate: { lte: endDate },
      checkOutDate: { gt: startDate },
    };
  }

  private async lockRoom(tx: Prisma.TransactionClient, roomId: string) {
    const locked = await tx.$queryRaw<{ id: string }[]>`
      SELECT id FROM hotel_rooms WHERE id = ${roomId}::uuid FOR UPDATE
    `;
    if (!locked.length) throw new NotFoundException(ROOM_NOT_FOUND);
  }

  private async assertCanManage(adminId: number) {
    if (!Number.isInteger(adminId)) {
      throw new BadRequestException('Authenticated admin id must be an integer');
    }
    const admin = await this.prisma.admin.findUnique({
      where: { admin_id: adminId },
      select: { role: true, is_active: true },
    });
    if (!admin?.is_active) {
      throw new ForbiddenException('This admin account is not active');
    }
    if (admin.role !== AdminRole.owner && admin.role !== AdminRole.admin) {
      throw new ForbiddenException('Only owners and admins can manage room blocks');
    }
  }

  private validateStay(checkIn: string, checkOut: string): StayDates {
    const checkInDate = this.parseDate(checkIn, 'checkIn');
    const checkOutDate = this.parseDate(checkOut, 'checkOut');
    if (checkOutDate <= checkInDate) {
      throw new BadRequestException('checkOut must be after checkIn');
    }
    if (checkInDate < this.today()) {
      throw new BadRequestException('checkIn cannot be in the past');
    }
    return {
      checkIn: checkInDate,
      checkOut: checkOutDate,
      nights: (checkOutDate.getTime() - checkInDate.getTime()) / 86_400_000,
    };
  }

  private parseDate(value: string, field: string): Date {
    if (!DATE_ONLY_PATTERN.test(value)) {
      throw new BadRequestException(`${field} must be a calendar date in YYYY-MM-DD format`);
    }
    const parsed = new Date(`${value}T00:00:00.000Z`);
    if (
      Number.isNaN(parsed.getTime()) ||
      parsed.toISOString().slice(0, 10) !== value
    ) {
      throw new BadRequestException(`${field} must be a valid calendar date`);
    }
    return parsed;
  }

  private calendarDates(month: string) {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
      throw new BadRequestException('month must use YYYY-MM format');
    }
    const monthStart = new Date(`${month}-01T00:00:00.000Z`);
    if (Number.isNaN(monthStart.getTime())) {
      throw new BadRequestException('month must be a valid calendar month');
    }
    const monthEnd = new Date(
      Date.UTC(monthStart.getUTCFullYear(), monthStart.getUTCMonth() + 1, 1),
    );
    const dates: string[] = [];
    for (let date = monthStart; date < monthEnd; date = this.addDays(date, 1)) {
      dates.push(this.dateString(date));
    }
    return { monthStart, monthEnd, dates };
  }

  private addDays(value: Date | string, days: number): Date {
    const date = typeof value === 'string' ? this.parseDate(value, 'date') : new Date(value);
    date.setUTCDate(date.getUTCDate() + days);
    return date;
  }

  private dateString(value: Date): string {
    return value.toISOString().slice(0, 10);
  }

  private today(): Date {
    const now = new Date();
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  }

  private isUuid(value: string): boolean {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      value,
    );
  }

  private audit(
    tx: Prisma.TransactionClient,
    adminId: number,
    action: string,
    id: string,
    diff: Prisma.InputJsonValue,
  ) {
    return tx.auditLog.create({
      data: {
        admin_id: adminId,
        action,
        entity: 'RoomBlock',
        entity_id: id,
        diff,
      },
    });
  }

  private isPrismaError(error: unknown, code: string): boolean {
    return error instanceof Prisma.PrismaClientKnownRequestError && error.code === code;
  }
}
