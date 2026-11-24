import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import {
  AdminRole,
  HotelReservationStatus,
  Prisma,
} from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import { HotelAvailabilityService } from '../availability/hotel-availability.service.js';
import { publicRoomTypeWhere } from '../room-types/public-room-type-visibility.js';
import {
  CreatePublicHotelBookingDto,
  CreateHotelBookingDto,
  HotelBookingCustomerDto,
  HotelBookingsQueryDto,
  PublicHotelAvailabilityDto,
  PublicHotelBookingIdentityDto,
  SetHotelBookingGuestsDto,
  UpdateHotelBookingDto,
} from './dto/hotel-booking.dto.js';

const BOOKING_NOT_FOUND = 'Hotel booking not found';
const ROOM_NOT_FOUND = 'One or more selected hotel rooms were not found';
const TERMINAL_STATUSES: HotelReservationStatus[] = [
  HotelReservationStatus.cancelled,
  HotelReservationStatus.checked_out,
];
export const CONFIRMED_CANCELLATION_HOURS = 48;

const bookingDetailsInclude = {
  customer: { select: { id: true, name: true, phone: true, email: true } },
  rooms: {
    include: {
      room: {
        select: {
          id: true,
          roomNumber: true,
          floor: true,
          roomType: { select: { id: true, name: true, maxAdults: true, maxChildren: true } },
        },
      },
    },
  },
  guests: {
    include: {
      guest: { select: { id: true, name: true, phone: true, email: true } },
    },
  },
} satisfies Prisma.HotelReservationInclude;

const bookingListInclude = {
  customer: { select: { id: true, name: true, phone: true, email: true } },
  rooms: {
    include: {
      room: {
        select: { id: true, roomNumber: true, roomType: { select: { id: true, name: true } } },
      },
    },
  },
} satisfies Prisma.HotelReservationInclude;

type RoomRate = {
  id: string;
  roomType: {
    maxAdults: number;
    maxChildren: number;
    basePrice: Prisma.Decimal;
  };
};

type BookingCreateInput = {
  customer: HotelBookingCustomerDto;
  checkInDate: string;
  checkOutDate: string;
  adults: number;
  children: number;
  roomIds: string[];
  specialRequests?: string | null;
  status: HotelReservationStatus;
};

@Injectable()
export class HotelBookingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly availability: HotelAvailabilityService,
  ) {}

  async list(query: HotelBookingsQueryDto) {
    const checkInFrom = query.checkInFrom
      ? this.parseDate(query.checkInFrom, 'checkInFrom')
      : undefined;
    const checkInTo = query.checkInTo
      ? this.parseDate(query.checkInTo, 'checkInTo')
      : undefined;
    const checkOutFrom = query.checkOutFrom
      ? this.parseDate(query.checkOutFrom, 'checkOutFrom')
      : undefined;
    const checkOutTo = query.checkOutTo
      ? this.parseDate(query.checkOutTo, 'checkOutTo')
      : undefined;
    this.assertRangeOrder(checkInFrom, checkInTo, 'checkInFrom', 'checkInTo');
    this.assertRangeOrder(checkOutFrom, checkOutTo, 'checkOutFrom', 'checkOutTo');
    const search = query.search?.trim();
    const rows = await this.prisma.hotelReservation.findMany({
      where: {
        ...(query.status ? { status: query.status } : {}),
        ...(checkInFrom || checkInTo
          ? {
              checkInDate: {
                ...(checkInFrom ? { gte: checkInFrom } : {}),
                ...(checkInTo ? { lte: checkInTo } : {}),
              },
            }
          : {}),
        ...(checkOutFrom || checkOutTo
          ? {
              checkOutDate: {
                ...(checkOutFrom ? { gte: checkOutFrom } : {}),
                ...(checkOutTo ? { lte: checkOutTo } : {}),
              },
            }
          : {}),
        ...(search
          ? {
              OR: [
                { bookingReference: { contains: search, mode: 'insensitive' } },
                {
                  customer: {
                    is: {
                      OR: [
                        { name: { contains: search, mode: 'insensitive' } },
                        { phone: { contains: search, mode: 'insensitive' } },
                        { email: { contains: search, mode: 'insensitive' } },
                      ],
                    },
                  },
                },
              ],
            }
          : {}),
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      skip: query.skip,
      take: query.take,
      include: bookingListInclude,
    });
    return rows.map((row) => this.presentReservation(row));
  }

  async get(id: string) {
    const reservation = await this.prisma.hotelReservation.findUnique({
      where: { id },
      include: bookingDetailsInclude,
    });
    if (!reservation) throw new NotFoundException(BOOKING_NOT_FOUND);
    return this.presentReservation(reservation);
  }

  async create(adminId: number, dto: CreateHotelBookingDto) {
    await this.assertCanWrite(adminId);
    if (
      dto.status !== undefined &&
      dto.status !== HotelReservationStatus.pending &&
      dto.status !== HotelReservationStatus.confirmed
    ) {
      throw new BadRequestException('A new booking can only be pending or confirmed');
    }

    const reservation = await this.createInSerializableTransaction(adminId, {
      customer: dto.customer,
      checkInDate: dto.checkInDate,
      checkOutDate: dto.checkOutDate,
      adults: dto.adults,
      children: dto.children ?? 0,
      roomIds: dto.roomIds,
      specialRequests: dto.specialRequests,
      status: HotelReservationStatus.confirmed,
    });
    return this.presentReservation(reservation);
  }

  publicAvailability(dto: PublicHotelAvailabilityDto) {
    return this.availability.findAvailableRoomTypes({
      checkIn: dto.checkIn,
      checkOut: dto.checkOut,
      adults: dto.adults,
      children: dto.children ?? 0,
      amenityIds: dto.amenityIds,
    });
  }

  async createPublic(dto: CreatePublicHotelBookingDto) {
    const roomCount = dto.roomCount ?? 1;
    if (!Number.isInteger(roomCount) || roomCount < 1 || roomCount > 5) {
      throw new BadRequestException('roomCount must be an integer between 1 and 5');
    }

    const roomType = await this.prisma.roomType.findFirst({
      where: publicRoomTypeWhere({ id: dto.roomTypeId }),
      select: { maxAdults: true, maxChildren: true, basePrice: true },
    });
    if (!roomType) {
      throw new NotFoundException('Hotel room type not found');
    }

    const availableRooms = await this.availability.findAvailableRooms({
      checkIn: dto.checkInDate,
      checkOut: dto.checkOutDate,
      roomTypeId: dto.roomTypeId,
    });
    if (availableRooms.length < roomCount) {
      throw new ConflictException('Not enough rooms of this type are available for these dates');
    }
    const selectedRooms = availableRooms.slice(0, roomCount);
    this.assertCapacity(selectedRooms, dto.adults, dto.children ?? 0);

    const reservation = await this.createInSerializableTransaction(null, {
      customer: dto.customer,
      checkInDate: dto.checkInDate,
      checkOutDate: dto.checkOutDate,
      adults: dto.adults,
      children: dto.children ?? 0,
      roomIds: selectedRooms.map(({ id }) => id),
      specialRequests: dto.specialRequests,
      status: HotelReservationStatus.confirmed,
    });
    return this.presentPublicCreatedReservation(reservation);
  }

  async lookupPublic(dto: PublicHotelBookingIdentityDto) {
    const reservation = await this.prisma.hotelReservation.findFirst({
      where: {
        bookingReference: dto.bookingReference.trim(),
        customer: { is: { phone: this.normalizePhone(dto.phone) } },
      },
      include: bookingDetailsInclude,
    });
    if (!reservation) throw new NotFoundException('Booking not found');
    return this.presentPublicReservation(reservation);
  }

  async cancelPublic(dto: PublicHotelBookingIdentityDto) {
    try {
      return await this.prisma.$transaction(
        async (tx) => {
          const reservation = await tx.hotelReservation.findFirst({
            where: {
              bookingReference: dto.bookingReference.trim(),
              customer: { is: { phone: this.normalizePhone(dto.phone) } },
            },
            select: {
              id: true,
              status: true,
              checkInDate: true,
            },
          });
          if (!reservation) throw new NotFoundException('Booking not found');
          const canCancel =
            reservation.status === HotelReservationStatus.pending ||
            (reservation.status === HotelReservationStatus.confirmed &&
              reservation.checkInDate.getTime() - Date.now() >
                CONFIRMED_CANCELLATION_HOURS * 60 * 60 * 1000);
          if (!canCancel) {
            throw new BadRequestException(
              'This booking can no longer be cancelled online',
            );
          }

          const updated = await tx.hotelReservation.updateMany({
            where: { id: reservation.id, status: reservation.status },
            data: { status: HotelReservationStatus.cancelled },
          });
          if (updated.count === 0) {
            throw new ConflictException('Booking status changed, refresh and retry');
          }
          await this.audit(
            tx,
            null,
            'hotel_booking.cancel',
            reservation.id,
            {
              before: reservation.status,
              after: HotelReservationStatus.cancelled,
              source: 'customer',
            },
          );
          return this.presentPublicReservation(
            await this.getRawFromTransaction(tx, reservation.id),
          );
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
    } catch (error) {
      if (this.isPrismaError(error, 'P2034')) {
        throw new ConflictException('Booking changed concurrently; retry the request');
      }
      throw error;
    }
  }

  async update(adminId: number, id: string, dto: UpdateHotelBookingDto) {
    await this.assertCanWrite(adminId);
    try {
      return await this.prisma.$transaction(
        async (tx) => {
          const existing = await tx.hotelReservation.findUnique({
            where: { id },
            include: { rooms: { select: { roomId: true, nightlyRate: true } } },
          });
          if (!existing) throw new NotFoundException(BOOKING_NOT_FOUND);

          const roomIds = dto.roomIds ?? existing.rooms.map(({ roomId }) => roomId);
          const checkInDate = dto.checkInDate ?? this.dateString(existing.checkInDate);
          const checkOutDate = dto.checkOutDate ?? this.dateString(existing.checkOutDate);
          const datesOrRoomsChanged =
            checkInDate !== this.dateString(existing.checkInDate) ||
            checkOutDate !== this.dateString(existing.checkOutDate) ||
            !this.sameIds(roomIds, existing.rooms.map(({ roomId }) => roomId));
          if (datesOrRoomsChanged && TERMINAL_STATUSES.includes(existing.status)) {
            throw new BadRequestException(
              'Dates and rooms cannot be edited for cancelled or checked-out bookings',
            );
          }

          const adults = dto.adults ?? existing.adults;
          const children = dto.children ?? existing.children;
          const rooms = await this.findRoomsWithRates(tx, roomIds);
          this.assertCapacity(rooms, adults, children);

          let totalAmount = existing.totalAmount;
          let rates = existing.rooms.map(({ roomId, nightlyRate }) => ({
            roomId,
            nightlyRate,
          }));
          if (datesOrRoomsChanged) {
            const dates = this.validateStay(checkInDate, checkOutDate);
            await this.availability.assertRoomsAvailable(
              tx,
              roomIds,
              checkInDate,
              checkOutDate,
              id,
            );
            rates = this.roomRates(rooms);
            totalAmount = this.totalAmount(rates, dates.nights);
            await tx.reservationRoom.deleteMany({ where: { reservationId: id } });
            await tx.reservationRoom.createMany({
              data: rates.map(({ roomId, nightlyRate }) => ({
                reservationId: id,
                roomId,
                nightlyRate,
              })),
            });
          } else if (
            (existing.status === HotelReservationStatus.pending ||
              existing.status === HotelReservationStatus.confirmed) &&
            checkInDate >= this.dateString(this.today())
          ) {
            this.validateStay(checkInDate, checkOutDate);
            await this.availability.assertRoomsAvailable(
              tx,
              roomIds,
              checkInDate,
              checkOutDate,
              id,
            );
          }

          const reservation = await tx.hotelReservation.update({
            where: { id },
            data: {
              ...(dto.checkInDate !== undefined ? { checkInDate: this.parseDate(checkInDate, 'checkInDate') } : {}),
              ...(dto.checkOutDate !== undefined ? { checkOutDate: this.parseDate(checkOutDate, 'checkOutDate') } : {}),
              ...(dto.adults !== undefined ? { adults } : {}),
              ...(dto.children !== undefined ? { children } : {}),
              ...(dto.specialRequests !== undefined ? { specialRequests: dto.specialRequests } : {}),
              ...(datesOrRoomsChanged ? { totalAmount } : {}),
            },
          });
          await this.audit(tx, adminId, 'hotel_booking.update', id, {
            before: {
              checkInDate: this.dateString(existing.checkInDate),
              checkOutDate: this.dateString(existing.checkOutDate),
              adults: existing.adults,
              children: existing.children,
              totalAmount: existing.totalAmount?.toFixed(2) ?? null,
              roomIds: existing.rooms.map(({ roomId }) => roomId),
            },
            after: {
              checkInDate: this.dateString(reservation.checkInDate),
              checkOutDate: this.dateString(reservation.checkOutDate),
              adults: reservation.adults,
              children: reservation.children,
              totalAmount: reservation.totalAmount?.toFixed(2) ?? null,
              roomIds: rates.map(({ roomId }) => roomId),
            },
          });
          return this.getFromTransaction(tx, id);
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
    } catch (error) {
      if (this.isPrismaError(error, 'P2034')) {
        throw new ConflictException('Booking availability changed concurrently; retry the request');
      }
      if (this.isPrismaError(error, 'P2002')) {
        throw new ConflictException('A room or booking with the supplied unique value already exists');
      }
      throw error;
    }
  }

  async updateStatus(
    adminId: number,
    id: string,
    status: HotelReservationStatus,
  ) {
    return this.changeStatus(
      adminId,
      id,
      status,
      status === HotelReservationStatus.cancelled ? 'hotel_booking.cancel' : 'hotel_booking.status',
    );
  }

  confirm(adminId: number, id: string) {
    return this.changeStatus(
      adminId,
      id,
      HotelReservationStatus.confirmed,
      'hotel_booking.status',
    );
  }

  cancel(adminId: number, id: string) {
    return this.changeStatus(
      adminId,
      id,
      HotelReservationStatus.cancelled,
      'hotel_booking.cancel',
    );
  }

  checkIn(adminId: number, id: string) {
    return this.changeStatus(
      adminId,
      id,
      HotelReservationStatus.checked_in,
      'hotel_booking.status',
    );
  }

  checkOut(adminId: number, id: string) {
    return this.changeStatus(
      adminId,
      id,
      HotelReservationStatus.checked_out,
      'hotel_booking.status',
    );
  }

  async setGuests(adminId: number, id: string, dto: SetHotelBookingGuestsDto) {
    await this.assertCanWrite(adminId);
    const guests = dto.guests;
    if (guests.filter(({ isLeadGuest }) => isLeadGuest).length !== 1) {
      throw new BadRequestException('The guest list must contain exactly one lead guest');
    }
    const guestIds = guests.map(({ guestId }) => guestId);
    if (new Set(guestIds).size !== guestIds.length) {
      throw new BadRequestException('The guest list cannot contain duplicate guestIds');
    }

    return this.prisma.$transaction(async (tx) => {
      const reservation = await tx.hotelReservation.findUnique({
        where: { id },
        select: { id: true },
      });
      if (!reservation) throw new NotFoundException(BOOKING_NOT_FOUND);
      const existingGuests = await tx.customer.findMany({
        where: { id: { in: guestIds } },
        select: { id: true },
      });
      if (existingGuests.length !== guestIds.length) {
        throw new BadRequestException('One or more guestIds do not refer to customers');
      }

      await tx.reservationGuest.deleteMany({ where: { reservationId: id } });
      await tx.reservationGuest.createMany({
        data: guests.map(({ guestId, isLeadGuest }) => ({
          reservationId: id,
          guestId,
          isLeadGuest,
        })),
      });
      await this.audit(tx, adminId, 'hotel_booking.guests', id, {
        guestIds: guests.map(({ guestId, isLeadGuest }) => ({ guestId, isLeadGuest })),
      });
      return this.getFromTransaction(tx, id);
    });
  }

  private async changeStatus(
    adminId: number,
    id: string,
    status: HotelReservationStatus,
    action: string,
  ) {
    await this.assertCanWrite(adminId);
    try {
      return await this.prisma.$transaction(
        async (tx) => {
          const existing = await tx.hotelReservation.findUnique({
            where: { id },
            select: {
              id: true,
              status: true,
              checkInDate: true,
              checkOutDate: true,
              rooms: { select: { roomId: true } },
            },
          });
          if (!existing) throw new NotFoundException(BOOKING_NOT_FOUND);

          const allowed: Record<HotelReservationStatus, HotelReservationStatus[]> = {
            [HotelReservationStatus.pending]: [
              HotelReservationStatus.confirmed,
              HotelReservationStatus.cancelled,
            ],
            [HotelReservationStatus.confirmed]: [
              HotelReservationStatus.checked_in,
              HotelReservationStatus.cancelled,
              HotelReservationStatus.no_show,
            ],
            [HotelReservationStatus.checked_in]: [HotelReservationStatus.checked_out],
            [HotelReservationStatus.checked_out]: [],
            [HotelReservationStatus.cancelled]: [],
            [HotelReservationStatus.no_show]: [],
          };
          if (!allowed[existing.status].includes(status)) {
            throw new BadRequestException(
              `Cannot change booking status from ${existing.status} to ${status}`,
            );
          }
          if (status === HotelReservationStatus.confirmed) {
            await this.availability.assertRoomsAvailable(
              tx,
              existing.rooms.map(({ roomId }) => roomId),
              this.dateString(existing.checkInDate),
              this.dateString(existing.checkOutDate),
              id,
            );
          }
          const updated = await tx.hotelReservation.updateMany({
            where: { id, status: existing.status },
            data: { status },
          });
          if (updated.count === 0) {
            throw new ConflictException('Booking status changed, refresh and retry');
          }
          await this.audit(tx, adminId, action, id, {
            before: existing.status,
            after: status,
          });
          return this.getFromTransaction(tx, id);
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
    } catch (error) {
      if (this.isPrismaError(error, 'P2034')) {
        throw new ConflictException('Booking availability changed concurrently; retry the request');
      }
      throw error;
    }
  }

  private async findRoomsWithRates(
    tx: Prisma.TransactionClient,
    roomIds: string[],
  ): Promise<RoomRate[]> {
    if (!roomIds.length || new Set(roomIds).size !== roomIds.length) {
      throw new BadRequestException('Select one or more distinct rooms');
    }
    const rooms = await tx.hotelRoom.findMany({
      where: { id: { in: roomIds } },
      select: {
        id: true,
        roomType: {
          select: { maxAdults: true, maxChildren: true, basePrice: true },
        },
      },
    });
    if (rooms.length !== roomIds.length) throw new NotFoundException(ROOM_NOT_FOUND);
    const roomsById = new Map(rooms.map((room) => [room.id, room]));
    return roomIds.map((roomId) => roomsById.get(roomId)!);
  }

  private async createInSerializableTransaction(
    adminId: number | null,
    input: BookingCreateInput,
  ) {
    try {
      return await this.prisma.$transaction(
        (tx) => this.createInTransaction(tx, adminId, input),
        {
          isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
          maxWait: 10_000,
          timeout: 20_000,
        },
      );
    } catch (error) {
      if (this.isPrismaError(error, 'P2028')) {
        throw new ServiceUnavailableException(
          'The booking service is busy; please try again',
        );
      }
      if (this.isPrismaError(error, 'P2034')) {
        throw new ConflictException('Booking availability changed concurrently; retry the request');
      }
      if (this.isPrismaError(error, 'P2002')) {
        throw new ConflictException('A customer or booking with the supplied unique value already exists');
      }
      throw error;
    }
  }

  private async createInTransaction(
    tx: Prisma.TransactionClient,
    adminId: number | null,
    input: BookingCreateInput,
  ) {
    const dates = this.validateStay(input.checkInDate, input.checkOutDate);
    const rooms = await this.findRoomsWithRates(tx, input.roomIds);
    this.assertCapacity(rooms, input.adults, input.children);

    const phone = this.normalizePhone(input.customer.phone);
    const customer = await tx.customer.upsert({
      where: { phone },
      create: {
        phone,
        name: input.customer.name.trim(),
        email: input.customer.email?.trim() || null,
      },
      update: {},
    });

    await this.availability.assertRoomsAvailable(
      tx,
      input.roomIds,
      input.checkInDate,
      input.checkOutDate,
    );
    const rates = this.roomRates(rooms);
    const totalAmount = this.totalAmount(rates, dates.nights);
    const reservation = await tx.hotelReservation.create({
      data: {
        customerId: customer.id,
        checkInDate: dates.checkIn,
        checkOutDate: dates.checkOut,
        adults: input.adults,
        children: input.children,
        specialRequests: input.specialRequests ?? null,
        status: input.status,
        totalAmount,
      },
    });
    await tx.reservationRoom.createMany({
      data: rates.map(({ roomId, nightlyRate }) => ({
        reservationId: reservation.id,
        roomId,
        nightlyRate,
      })),
    });
    await tx.reservationGuest.create({
      data: {
        reservationId: reservation.id,
        guestId: customer.id,
        isLeadGuest: true,
      },
    });
    await this.audit(tx, adminId, 'hotel_booking.create', reservation.id, {
      customerId: customer.id,
      roomIds: input.roomIds,
      checkInDate: input.checkInDate,
      checkOutDate: input.checkOutDate,
      totalAmount: totalAmount.toFixed(2),
    });
    return this.getRawFromTransaction(tx, reservation.id);
  }

  private presentPublicCreatedReservation(reservation: {
    bookingReference: string;
    checkInDate: Date;
    checkOutDate: Date;
    adults: number;
    children: number;
    status: HotelReservationStatus;
    totalAmount: Prisma.Decimal | string | null;
    customer: { name: string; phone: string; email: string | null };
    rooms: {
      nightlyRate: Prisma.Decimal | string;
      room: { roomType: { name: string } };
    }[];
  }) {
    return {
      bookingReference: reservation.bookingReference,
      checkInDate: this.dateString(reservation.checkInDate),
      checkOutDate: this.dateString(reservation.checkOutDate),
      status: reservation.status,
      adults: reservation.adults,
      children: reservation.children,
      customer: reservation.customer,
      roomType: { name: reservation.rooms[0]?.room.roomType.name },
      roomCount: reservation.rooms.length,
      totalAmount: this.formatMoney(reservation.totalAmount),
      rooms: reservation.rooms.map(({ nightlyRate, room }) => ({
        roomType: { name: room.roomType.name },
        nightlyRate: this.formatMoney(nightlyRate),
      })),
    };
  }

  private presentPublicReservation(reservation: {
    bookingReference: string;
    checkInDate: Date;
    checkOutDate: Date;
    adults: number;
    children: number;
    status: HotelReservationStatus;
    specialRequests: string | null;
    totalAmount: Prisma.Decimal | string | null;
    customer: { name: string; phone: string; email: string | null };
    rooms: {
      nightlyRate: Prisma.Decimal | string;
      room: { roomType: { name: string } };
    }[];
  }) {
    return {
      bookingReference: reservation.bookingReference,
      checkInDate: this.dateString(reservation.checkInDate),
      checkOutDate: this.dateString(reservation.checkOutDate),
      adults: reservation.adults,
      children: reservation.children,
      status: reservation.status,
      canCancel:
        reservation.status === HotelReservationStatus.pending ||
        (reservation.status === HotelReservationStatus.confirmed &&
          reservation.checkInDate.getTime() - Date.now() >
            CONFIRMED_CANCELLATION_HOURS * 60 * 60 * 1000),
      specialRequests: reservation.specialRequests,
      totalAmount: this.formatMoney(reservation.totalAmount),
      customer: {
        name: reservation.customer.name,
        phone: reservation.customer.phone,
        email: reservation.customer.email,
      },
      rooms: reservation.rooms.map(({ nightlyRate, room }) => ({
        roomType: { name: room.roomType.name },
        nightlyRate: this.formatMoney(nightlyRate),
      })),
    };
  }

  private formatMoney(value: Prisma.Decimal | string | null): string | null {
    if (value === null) return null;
    return typeof value === 'string' ? new Prisma.Decimal(value).toFixed(2) : value.toFixed(2);
  }

  private assertCapacity(rooms: RoomRate[], adults: number, children: number) {
    if (!Number.isInteger(adults) || adults < 1 || !Number.isInteger(children) || children < 0) {
      throw new BadRequestException('At least one adult and a non-negative number of children are required');
    }
    const adultCapacity = rooms.reduce((sum, room) => sum + room.roomType.maxAdults, 0);
    const childCapacity = rooms.reduce((sum, room) => sum + room.roomType.maxChildren, 0);
    if (adults > adultCapacity || children > childCapacity || adults + children > adultCapacity + childCapacity) {
      throw new BadRequestException(
        `Guest count exceeds the selected rooms' combined capacity (adults: ${adultCapacity}, children: ${childCapacity})`,
      );
    }
  }

  private roomRates(rooms: RoomRate[]) {
    return rooms.map(({ id, roomType }) => ({
      roomId: id,
      nightlyRate: roomType.basePrice,
    }));
  }

  private totalAmount(
    rates: { nightlyRate: Prisma.Decimal }[],
    nights: number,
  ): Prisma.Decimal {
    const nightlyTotal = rates.reduce(
      (total, { nightlyRate }) => total.add(nightlyRate),
      new Prisma.Decimal(0),
    );
    return nightlyTotal.mul(nights);
  }

  private validateStay(checkIn: string, checkOut: string) {
    const checkInDate = this.parseDate(checkIn, 'checkInDate');
    const checkOutDate = this.parseDate(checkOut, 'checkOutDate');
    if (checkOutDate <= checkInDate) {
      throw new BadRequestException('checkOutDate must be after checkInDate');
    }
    if (checkInDate < this.today()) {
      throw new BadRequestException('checkInDate cannot be in the past');
    }
    return {
      checkIn: checkInDate,
      checkOut: checkOutDate,
      nights: (checkOutDate.getTime() - checkInDate.getTime()) / 86_400_000,
    };
  }

  private parseDate(value: string, field: string): Date {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      throw new BadRequestException(`${field} must use YYYY-MM-DD format`);
    }
    const parsed = new Date(`${value}T00:00:00.000Z`);
    if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
      throw new BadRequestException(`${field} must be a valid calendar date`);
    }
    return parsed;
  }

  private today(): Date {
    const now = new Date();
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  }

  private assertRangeOrder(
    from: Date | undefined,
    to: Date | undefined,
    fromName: string,
    toName: string,
  ) {
    if (from && to && from > to) {
      throw new BadRequestException(`${toName} must be on or after ${fromName}`);
    }
  }

  private sameIds(left: string[], right: string[]) {
    return left.length === right.length && [...left].sort().every((id, index) => id === [...right].sort()[index]);
  }

  private dateString(value: Date): string {
    return value.toISOString().slice(0, 10);
  }

  private normalizePhone(phone: string): string {
    return phone.trim();
  }

  private async getFromTransaction(tx: Prisma.TransactionClient, id: string) {
    const reservation = await this.getRawFromTransaction(tx, id);
    return this.presentReservation(reservation);
  }

  private async getRawFromTransaction(tx: Prisma.TransactionClient, id: string) {
    const reservation = await tx.hotelReservation.findUnique({
      where: { id },
      include: bookingDetailsInclude,
    });
    if (!reservation) throw new NotFoundException(BOOKING_NOT_FOUND);
    return reservation;
  }

  private presentReservation<T extends {
    totalAmount: Prisma.Decimal | null;
    rooms: { nightlyRate: Prisma.Decimal; room: object }[];
  }>(reservation: T) {
    const { totalAmount, rooms, ...rest } = reservation;
    return {
      ...rest,
      totalAmount: totalAmount?.toFixed(2) ?? null,
      rooms: rooms.map(({ nightlyRate, ...room }) => ({
        ...room,
        nightlyRate: nightlyRate.toFixed(2),
      })),
    };
  }

  private async assertCanWrite(adminId: number) {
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
    if (
      admin.role !== AdminRole.owner &&
      admin.role !== AdminRole.admin &&
      admin.role !== AdminRole.staff
    ) {
      throw new ForbiddenException('This admin account cannot manage hotel bookings');
    }
  }

  private audit(
    tx: Prisma.TransactionClient,
    adminId: number | null,
    action: string,
    id: string,
    diff: Prisma.InputJsonValue,
  ) {
    return tx.auditLog.create({
      data: {
        admin_id: adminId,
        action,
        entity: 'HotelReservation',
        entity_id: id,
        diff,
      },
    });
  }

  private isPrismaError(error: unknown, code: string): boolean {
    return error instanceof Prisma.PrismaClientKnownRequestError && error.code === code;
  }
}
