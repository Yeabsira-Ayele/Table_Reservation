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
  CreateHotelRoomDto,
  HotelRoomsQueryDto,
  UpdateHotelRoomDto,
} from './dto/hotel-room.dto.js';

const ROOM_NOT_FOUND = 'Hotel room not found';
const ROOM_NUMBER_CONFLICT = 'A hotel room with that room number already exists';
const RESERVATION_CONFLICT_MESSAGE =
  'This room has reservation history and cannot be deleted. Set it to UNAVAILABLE instead.';
const ROOM_STATUS_CONFLICT_MESSAGE =
  'This room has future pending, confirmed, or checked-in reservations and cannot be set unavailable.';

const BLOCKING_RESERVATION_STATUSES = [
  HotelReservationStatus.pending,
  HotelReservationStatus.confirmed,
  HotelReservationStatus.checked_in,
];

@Injectable()
export class HotelRoomsService {
  constructor(private readonly prisma: PrismaService) {}

  list(query: HotelRoomsQueryDto) {
    return this.prisma.hotelRoom.findMany({
      where: {
        ...(query.status !== undefined ? { status: query.status } : {}),
        ...(query.floor !== undefined ? { floor: query.floor } : {}),
        ...(query.roomTypeId ? { roomTypeId: query.roomTypeId } : {}),
      },
      orderBy: { roomNumber: 'asc' },
      skip: query.skip,
      take: query.take,
      include: {
        roomType: {
          select: { id: true, name: true, maxAdults: true, maxChildren: true },
        },
      },
    });
  }

  async get(id: string) {
    const today = this.today();
    const room = await this.prisma.hotelRoom.findUnique({
      where: { id },
      include: {
        roomType: {
          select: {
            id: true,
            name: true,
            maxAdults: true,
            maxChildren: true,
            amenities: { include: { amenity: true } },
          },
        },
        reservations: {
          where: {
            reservation: {
              is: this.upcomingReservationFilter(today),
            },
          },
          orderBy: { reservation: { checkInDate: 'asc' } },
          select: {
            reservation: {
              select: {
                id: true,
                bookingReference: true,
                checkInDate: true,
                checkOutDate: true,
                adults: true,
                children: true,
                status: true,
                customer: { select: { name: true, phone: true, email: true } },
              },
            },
          },
        },
        blocks: {
          where: { endDate: { gte: today } },
          orderBy: { startDate: 'asc' },
          select: { id: true, startDate: true, endDate: true, reason: true },
        },
      },
    });
    if (!room) throw new NotFoundException(ROOM_NOT_FOUND);
    const { reservations, ...roomDetails } = room;
    return {
      ...roomDetails,
      roomType: {
        ...room.roomType,
        amenities: room.roomType.amenities.map(({ amenity }) => amenity),
      },
      upcomingReservations: reservations.map(({ reservation }) => reservation),
    };
  }

  async create(adminId: number, dto: CreateHotelRoomDto) {
    await this.assertCanManage(adminId);
    try {
      return await this.prisma.$transaction(async (tx) => {
        const roomType = await tx.roomType.findUnique({
          where: { id: dto.roomTypeId },
          select: { id: true },
        });
        if (!roomType) throw new NotFoundException('Hotel room type not found');
        const room = await tx.hotelRoom.create({
          data: {
            roomNumber: dto.roomNumber.trim(),
            roomTypeId: dto.roomTypeId,
            floor: dto.floor ?? null,
          },
          include: { roomType: { select: { id: true, name: true } } },
        });
        await this.audit(tx, adminId, 'hotel_room.create', room.id, {
          roomNumber: room.roomNumber,
          roomTypeId: room.roomTypeId,
          floor: room.floor,
        });
        return room;
      });
    } catch (error) {
      if (this.isPrismaError(error, 'P2002')) {
        throw new ConflictException(ROOM_NUMBER_CONFLICT);
      }
      throw error;
    }
  }

  async update(adminId: number, id: string, dto: UpdateHotelRoomDto) {
    await this.assertCanManage(adminId);
    try {
      return await this.prisma.$transaction(async (tx) => {
        const existing = await tx.hotelRoom.findUnique({ where: { id } });
        if (!existing) throw new NotFoundException(ROOM_NOT_FOUND);
        if (dto.roomTypeId !== undefined) {
          const roomType = await tx.roomType.findUnique({
            where: { id: dto.roomTypeId },
            select: { id: true },
          });
          if (!roomType) throw new NotFoundException('Hotel room type not found');
        }

        const data: Prisma.HotelRoomUncheckedUpdateInput = {};
        if (dto.roomNumber !== undefined) data.roomNumber = dto.roomNumber.trim();
        if (dto.floor !== undefined) data.floor = dto.floor;
        if (dto.roomTypeId !== undefined) data.roomTypeId = dto.roomTypeId;
        if (!Object.keys(data).length) return existing;

        const room = await tx.hotelRoom.update({
          where: { id },
          data,
          include: { roomType: { select: { id: true, name: true } } },
        });
        await this.audit(tx, adminId, 'hotel_room.update', id, {
          before: {
            roomNumber: existing.roomNumber,
            roomTypeId: existing.roomTypeId,
            floor: existing.floor,
          },
          after: {
            roomNumber: room.roomNumber,
            roomTypeId: room.roomTypeId,
            floor: room.floor,
          },
        });
        return room;
      });
    } catch (error) {
      if (this.isPrismaError(error, 'P2002')) {
        throw new ConflictException(ROOM_NUMBER_CONFLICT);
      }
      throw error;
    }
  }

  async updateStatus(adminId: number, id: string, status: HotelRoomStatus) {
    await this.assertCanManage(adminId);
    try {
      return await this.prisma.$transaction(
        async (tx) => {
          await this.lockRoom(tx, id);
          const existing = await tx.hotelRoom.findUnique({ where: { id } });
          if (!existing) throw new NotFoundException(ROOM_NOT_FOUND);
          if (existing.status === status) return existing;

          if (
            status === HotelRoomStatus.UNAVAILABLE ||
            status === HotelRoomStatus.MAINTENANCE
          ) {
            const reservations = await tx.reservationRoom.findMany({
              where: {
                roomId: id,
                reservation: {
                  is: this.upcomingReservationFilter(this.today()),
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
            if (reservations.length) {
              throw new ConflictException({
                message: ROOM_STATUS_CONFLICT_MESSAGE,
                conflictingReservations: reservations.map(({ reservation }) => reservation),
              });
            }
          }

          const room = await tx.hotelRoom.update({ where: { id }, data: { status } });
          await this.audit(tx, adminId, 'hotel_room.status', id, {
            before: existing.status,
            after: room.status,
          });
          return room;
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
    } catch (error) {
      if (this.isPrismaError(error, 'P2034')) {
        throw new ConflictException(
          'Room status or reservations changed concurrently; refresh and retry',
        );
      }
      throw error;
    }
  }

  async delete(adminId: number, id: string) {
    await this.assertCanManage(adminId);
    try {
      return await this.prisma.$transaction(async (tx) => {
        await this.lockRoom(tx, id);
        const reservationCount = await tx.reservationRoom.count({ where: { roomId: id } });
        if (reservationCount > 0) {
          throw new ConflictException(RESERVATION_CONFLICT_MESSAGE);
        }
        await tx.hotelRoom.delete({ where: { id } });
        await this.audit(tx, adminId, 'hotel_room.delete', id, { deleted: true });
        return { id, deleted: true };
      });
    } catch (error) {
      if (this.isPrismaError(error, 'P2003')) {
        throw new ConflictException(RESERVATION_CONFLICT_MESSAGE);
      }
      throw error;
    }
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
      throw new ForbiddenException('Only owners and admins can manage hotel rooms');
    }
  }

  private async lockRoom(tx: Prisma.TransactionClient, id: string) {
    const locked = await tx.$queryRaw<{ id: string }[]>`
      SELECT id FROM hotel_rooms WHERE id = ${id}::uuid FOR UPDATE
    `;
    if (!locked.length) throw new NotFoundException(ROOM_NOT_FOUND);
  }

  private today(): Date {
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    return today;
  }

  private upcomingReservationFilter(today: Date): Prisma.HotelReservationWhereInput {
    return {
      status: { in: BLOCKING_RESERVATION_STATUSES },
      OR: [
        { status: HotelReservationStatus.checked_in },
        { checkOutDate: { gte: today } },
      ],
    };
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
        entity: 'HotelRoom',
        entity_id: id,
        diff,
      },
    });
  }

  private isPrismaError(error: unknown, code: string): boolean {
    return error instanceof Prisma.PrismaClientKnownRequestError && error.code === code;
  }
}
