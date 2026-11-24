import {
  BadRequestException,
  ConflictException,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { AdminRole, HotelReservationStatus, Prisma } from '@prisma/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HotelBookingsService } from './hotel-bookings.service.js';

describe('HotelBookingsService', () => {
  const admin = { role: AdminRole.staff, is_active: true };
  const reservationId = 'c41f342e-8d76-4732-8d1d-bbd6b14d69b1';
  const customerId = 'e1174ad5-f6ef-49c7-a31a-9bcd9ad3f461';
  const roomId = 'f2174ad5-f6ef-49c7-a31a-9bcd9ad3f462';
  const secondRoomId = 'f3174ad5-f6ef-49c7-a31a-9bcd9ad3f463';
  const tx = {
    hotelRoom: { findMany: vi.fn() },
    customer: { upsert: vi.fn() },
    hotelReservation: {
      create: vi.fn(),
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      updateMany: vi.fn(),
    },
    reservationRoom: { createMany: vi.fn(), deleteMany: vi.fn() },
    reservationGuest: { create: vi.fn(), createMany: vi.fn(), deleteMany: vi.fn() },
    auditLog: { create: vi.fn() },
  };
  const prisma = {
    admin: { findUnique: vi.fn() },
    roomType: { findUnique: vi.fn(), findFirst: vi.fn() },
    hotelReservation: { findMany: vi.fn(), findFirst: vi.fn(), findUnique: vi.fn() },
    $transaction: vi.fn(
      (callback: (transaction: typeof tx) => unknown, _options?: unknown) => callback(tx),
    ),
  };
  const availability = {
    assertRoomsAvailable: vi.fn(),
    findAvailableRooms: vi.fn(),
    findAvailableRoomTypes: vi.fn(),
  };
  let service: HotelBookingsService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new HotelBookingsService(prisma as never, availability as never);
    prisma.admin.findUnique.mockResolvedValue(admin);
    tx.auditLog.create.mockResolvedValue({});
    tx.reservationRoom.createMany.mockResolvedValue({ count: 1 });
    tx.reservationGuest.create.mockResolvedValue({});
    tx.hotelReservation.findUnique.mockResolvedValue({
      id: reservationId,
      bookingReference: 'HTL123',
      customerId,
      checkInDate: new Date('2099-12-01T00:00:00.000Z'),
      checkOutDate: new Date('2099-12-03T00:00:00.000Z'),
      adults: 2,
      children: 0,
      status: HotelReservationStatus.pending,
      specialRequests: null,
      totalAmount: new Prisma.Decimal('500.00'),
      customer: { id: customerId, name: 'Guest', phone: '+1234567890', email: null },
      rooms: [
        {
          roomId,
          nightlyRate: new Prisma.Decimal('250.00'),
          room: {
            id: roomId,
            roomNumber: '101',
            floor: 1,
            roomType: { id: 'type-id', name: 'Standard', maxAdults: 2, maxChildren: 1 },
          },
        },
      ],
      guests: [],
    });
  });

  it('auto-confirms new bookings, calculates totals, and checks availability transactionally', async () => {
    tx.hotelRoom.findMany.mockResolvedValue([
      {
        id: roomId,
        roomType: {
          maxAdults: 2,
          maxChildren: 1,
          basePrice: new Prisma.Decimal('250.00'),
        },
      },
    ]);
    tx.customer.upsert.mockResolvedValue({
      id: customerId,
      name: 'Guest',
      phone: '+1234567890',
      email: null,
    });
    tx.hotelReservation.create.mockResolvedValue({ id: reservationId });

    await service.create(7, {
      customer: { name: 'Guest', phone: '+1234567890' },
      checkInDate: '2099-12-01',
      checkOutDate: '2099-12-03',
      adults: 2,
      roomIds: [roomId],
      status: HotelReservationStatus.pending,
    });

    expect(availability.assertRoomsAvailable).toHaveBeenCalledWith(
      tx,
      [roomId],
      '2099-12-01',
      '2099-12-03',
    );
    expect(tx.hotelReservation.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        totalAmount: new Prisma.Decimal('500.00'),
        status: HotelReservationStatus.confirmed,
      }),
    });
    expect(tx.reservationRoom.createMany).toHaveBeenCalledWith({
      data: [
        {
          reservationId,
          roomId,
          nightlyRate: new Prisma.Decimal('250.00'),
        },
      ],
    });
    expect(prisma.$transaction).toHaveBeenCalledWith(
      expect.any(Function),
      {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
        maxWait: 10_000,
        timeout: 20_000,
      },
    );
    expect(tx.reservationGuest.create).toHaveBeenCalledWith({
      data: { reservationId, guestId: customerId, isLeadGuest: true },
    });
  });

  it('rejects invalid reservation status transitions', async () => {
    tx.hotelReservation.findUnique.mockResolvedValueOnce({
      id: reservationId,
      status: HotelReservationStatus.pending,
    });

    await expect(service.checkIn(7, reservationId)).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(tx.hotelReservation.update).not.toHaveBeenCalled();
  });

  it('rechecks room availability before an admin confirms a pending reservation', async () => {
    tx.hotelReservation.updateMany.mockResolvedValueOnce({ count: 1 });
    await service.confirm(7, reservationId);

    expect(availability.assertRoomsAvailable).toHaveBeenCalledWith(
      tx,
      [roomId],
      '2099-12-01',
      '2099-12-03',
      reservationId,
    );
    expect(prisma.$transaction).toHaveBeenCalledWith(
      expect.any(Function),
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  });

  it('excludes the current booking when rechecking availability during an edit', async () => {
    tx.hotelReservation.findUnique.mockResolvedValueOnce({
      id: reservationId,
      status: HotelReservationStatus.pending,
      checkInDate: new Date('2099-12-01T00:00:00.000Z'),
      checkOutDate: new Date('2099-12-03T00:00:00.000Z'),
      adults: 2,
      children: 0,
      rooms: [{ roomId, nightlyRate: new Prisma.Decimal('250.00') }],
    });
    tx.hotelRoom.findMany.mockResolvedValue([
      {
        id: roomId,
        roomType: {
          maxAdults: 2,
          maxChildren: 1,
          basePrice: new Prisma.Decimal('250.00'),
        },
      },
    ]);
    tx.hotelReservation.update.mockResolvedValue({
      checkInDate: new Date('2099-12-01T00:00:00.000Z'),
      checkOutDate: new Date('2099-12-03T00:00:00.000Z'),
      adults: 2,
      children: 0,
      totalAmount: new Prisma.Decimal('500.00'),
    });

    await service.update(7, reservationId, { specialRequests: 'Late arrival' });

    expect(availability.assertRoomsAvailable).toHaveBeenCalledWith(
      tx,
      [roomId],
      '2099-12-01',
      '2099-12-03',
      reservationId,
    );
  });

  it('creates a public booking from a server-selected room and omits internal identifiers', async () => {
    prisma.roomType.findFirst.mockResolvedValue({
      maxAdults: 2,
      maxChildren: 1,
      basePrice: new Prisma.Decimal('250.00'),
    });
    availability.findAvailableRooms.mockResolvedValue([
      { id: roomId, roomType: { maxAdults: 2, maxChildren: 1 } },
    ]);
    tx.hotelRoom.findMany.mockResolvedValue([
      {
        id: roomId,
        roomType: {
          maxAdults: 2,
          maxChildren: 1,
          basePrice: new Prisma.Decimal('250.00'),
        },
      },
    ]);
    tx.customer.upsert.mockResolvedValue({
      id: customerId,
      name: 'Guest',
      phone: '+1234567890',
      email: null,
    });
    tx.hotelReservation.create.mockResolvedValue({ id: reservationId });
    tx.hotelReservation.findUnique.mockResolvedValueOnce({
      bookingReference: 'HTL123',
      checkInDate: new Date('2099-12-01T00:00:00.000Z'),
      checkOutDate: new Date('2099-12-03T00:00:00.000Z'),
      adults: 2,
      children: 0,
      status: HotelReservationStatus.confirmed,
      totalAmount: new Prisma.Decimal('500.00'),
      customer: { name: 'Guest', phone: '+1234567890', email: null },
      rooms: [
        { nightlyRate: new Prisma.Decimal('250.00'), room: { roomType: { name: 'Standard' } } },
      ],
    });

    const response = await service.createPublic({
      roomTypeId: 'type-id',
      checkInDate: '2099-12-01',
      checkOutDate: '2099-12-03',
      adults: 2,
      customer: { name: 'Guest', phone: ' +1234567890 ' },
    });

    expect(availability.assertRoomsAvailable).toHaveBeenCalledWith(
      tx,
      [roomId],
      '2099-12-01',
      '2099-12-03',
    );
    expect(prisma.roomType.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'type-id' },
      }),
    );
    expect(tx.hotelReservation.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ status: HotelReservationStatus.confirmed }),
    });
    expect(prisma.$transaction).toHaveBeenCalledWith(
      expect.any(Function),
      {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
        maxWait: 10_000,
        timeout: 20_000,
      },
    );
    expect(response).toEqual({
      bookingReference: 'HTL123',
      checkInDate: '2099-12-01',
      checkOutDate: '2099-12-03',
      status: HotelReservationStatus.confirmed,
      adults: 2,
      children: 0,
      customer: { name: 'Guest', phone: '+1234567890', email: null },
      roomType: { name: 'Standard' },
      roomCount: 1,
      totalAmount: '500.00',
      rooms: [{ roomType: { name: 'Standard' }, nightlyRate: '250.00' }],
    });
    expect(JSON.stringify(response)).not.toContain(roomId);
    expect(JSON.stringify(response)).not.toContain('101');
  });

  it('rejects a public booking when another reservation commits during its availability check', async () => {
    prisma.roomType.findFirst.mockResolvedValue({
      maxAdults: 2,
      maxChildren: 1,
      basePrice: new Prisma.Decimal('250.00'),
    });
    availability.findAvailableRooms.mockResolvedValue([
      { id: roomId, roomType: { maxAdults: 2, maxChildren: 1 } },
    ]);
    prisma.$transaction.mockRejectedValueOnce(
      new Prisma.PrismaClientKnownRequestError('Concurrent transaction conflict', {
        code: 'P2034',
        clientVersion: 'test',
      }),
    );

    await expect(service.createPublic({
      roomTypeId: 'type-id',
      checkInDate: '2099-12-01',
      checkOutDate: '2099-12-03',
      adults: 2,
      customer: { name: 'Guest', phone: '+1234567890' },
    })).rejects.toBeInstanceOf(ConflictException);
  });

  it('returns service unavailable when a public booking transaction times out', async () => {
    prisma.roomType.findFirst.mockResolvedValue({
      maxAdults: 2,
      maxChildren: 1,
      basePrice: new Prisma.Decimal('250.00'),
    });
    availability.findAvailableRooms.mockResolvedValue([
      { id: roomId, roomType: { maxAdults: 2, maxChildren: 1 } },
    ]);
    prisma.$transaction.mockRejectedValueOnce(
      new Prisma.PrismaClientKnownRequestError('Transaction timed out', {
        code: 'P2028',
        clientVersion: 'test',
      }),
    );

    await expect(service.createPublic({
      roomTypeId: 'type-id',
      checkInDate: '2099-12-01',
      checkOutDate: '2099-12-03',
      adults: 2,
      customer: { name: 'Guest', phone: '+1234567890' },
    })).rejects.toBeInstanceOf(ServiceUnavailableException);
  });

  it('creates one public booking with multiple rooms when a room type has enough capacity', async () => {
    prisma.roomType.findFirst.mockResolvedValue({
      maxAdults: 2,
      maxChildren: 1,
      basePrice: new Prisma.Decimal('250.00'),
    });
    availability.findAvailableRooms.mockResolvedValue([
      { id: roomId, roomType: { maxAdults: 2, maxChildren: 1 } },
      { id: secondRoomId, roomType: { maxAdults: 2, maxChildren: 1 } },
    ]);
    tx.hotelRoom.findMany.mockResolvedValue([
      {
        id: roomId,
        roomType: {
          maxAdults: 2,
          maxChildren: 1,
          basePrice: new Prisma.Decimal('250.00'),
        },
      },
      {
        id: secondRoomId,
        roomType: {
          maxAdults: 2,
          maxChildren: 1,
          basePrice: new Prisma.Decimal('250.00'),
        },
      },
    ]);
    tx.customer.upsert.mockResolvedValue({
      id: customerId,
      name: 'Guest',
      phone: '+1234567890',
      email: null,
    });
    tx.hotelReservation.create.mockResolvedValue({ id: reservationId });
    tx.hotelReservation.findUnique.mockResolvedValueOnce({
      bookingReference: 'HTL123',
      checkInDate: new Date('2099-12-01T00:00:00.000Z'),
      checkOutDate: new Date('2099-12-03T00:00:00.000Z'),
      status: HotelReservationStatus.confirmed,
      totalAmount: new Prisma.Decimal('1000.00'),
      rooms: [
        { nightlyRate: new Prisma.Decimal('250.00'), room: { roomType: { name: 'Standard' } } },
        { nightlyRate: new Prisma.Decimal('250.00'), room: { roomType: { name: 'Standard' } } },
      ],
    });

    const response = await service.createPublic({
      roomTypeId: 'type-id',
      roomCount: 2,
      checkInDate: '2099-12-01',
      checkOutDate: '2099-12-03',
      adults: 3,
      customer: { name: 'Guest', phone: '+1234567890' },
    });

    expect(availability.assertRoomsAvailable).toHaveBeenCalledWith(
      tx,
      [roomId, secondRoomId],
      '2099-12-01',
      '2099-12-03',
    );
    expect(tx.reservationRoom.createMany).toHaveBeenCalledWith({
      data: [
        { reservationId, roomId, nightlyRate: new Prisma.Decimal('250.00') },
        { reservationId, roomId: secondRoomId, nightlyRate: new Prisma.Decimal('250.00') },
      ],
    });
    expect(response).toMatchObject({
      roomCount: 2,
      totalAmount: '1000.00',
      rooms: [
        { roomType: { name: 'Standard' }, nightlyRate: '250.00' },
        { roomType: { name: 'Standard' }, nightlyRate: '250.00' },
      ],
    });
  });

  it('rejects a public booking when fewer rooms are available than requested', async () => {
    prisma.roomType.findFirst.mockResolvedValue({
      maxAdults: 2,
      maxChildren: 1,
      basePrice: new Prisma.Decimal('250.00'),
    });
    availability.findAvailableRooms.mockResolvedValue([
      { id: roomId, roomType: { maxAdults: 2, maxChildren: 1 } },
    ]);

    await expect(service.createPublic({
      roomTypeId: 'type-id',
      roomCount: 2,
      checkInDate: '2099-12-01',
      checkOutDate: '2099-12-03',
      adults: 2,
      customer: { name: 'Guest', phone: '+1234567890' },
    })).rejects.toBeInstanceOf(ConflictException);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('returns the same not-found error for public lookups with a mismatched phone', async () => {
    prisma.hotelReservation.findFirst.mockResolvedValue(null);

    await expect(
      service.lookupPublic({ bookingReference: 'HTL123', phone: ' +1234567890 ' }),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(prisma.hotelReservation.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          bookingReference: 'HTL123',
          customer: { is: { phone: '+1234567890' } },
        },
      }),
    );
  });

  it('returns a matched public booking without internal IDs or room numbers', async () => {
    prisma.hotelReservation.findFirst.mockResolvedValue({
      id: reservationId,
      bookingReference: 'HTL123',
      checkInDate: new Date('2099-12-01T00:00:00.000Z'),
      checkOutDate: new Date('2099-12-03T00:00:00.000Z'),
      adults: 2,
      children: 0,
      status: HotelReservationStatus.pending,
      specialRequests: null,
      totalAmount: new Prisma.Decimal('500.00'),
      customer: {
        id: customerId,
        name: 'Guest',
        phone: '+1234567890',
        email: null,
      },
      rooms: [
        {
          nightlyRate: new Prisma.Decimal('250.00'),
          room: {
            id: roomId,
            roomNumber: '101',
            roomType: { id: 'type-id', name: 'Standard' },
          },
        },
      ],
    });

    const response = await service.lookupPublic({
      bookingReference: 'HTL123',
      phone: '+1234567890',
    });

    expect(response).toMatchObject({
      bookingReference: 'HTL123',
      customer: { name: 'Guest', phone: '+1234567890' },
      canCancel: true,
      rooms: [{ roomType: { name: 'Standard' }, nightlyRate: '250.00' }],
    });
    expect(JSON.stringify(response)).not.toContain(reservationId);
    expect(JSON.stringify(response)).not.toContain(customerId);
    expect(JSON.stringify(response)).not.toContain(roomId);
    expect(JSON.stringify(response)).not.toContain('101');
  });

  it('only exposes public cancellation when the server policy allows it', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2099-12-01T00:00:00.000Z'));
    prisma.hotelReservation.findFirst.mockResolvedValue({
      bookingReference: 'HTL123',
      checkInDate: new Date('2099-12-03T00:00:00.000Z'),
      checkOutDate: new Date('2099-12-05T00:00:00.000Z'),
      adults: 2,
      children: 0,
      status: HotelReservationStatus.confirmed,
      specialRequests: null,
      totalAmount: new Prisma.Decimal('500.00'),
      customer: { name: 'Guest', phone: '+1234567890', email: null },
      rooms: [{
        nightlyRate: new Prisma.Decimal('250.00'),
        room: { roomType: { name: 'Standard' } },
      }],
    });

    try {
      const response = await service.lookupPublic({
        bookingReference: 'HTL123',
        phone: '+1234567890',
      });
      expect(response.canCancel).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });

  it('does not allow public cancellation at exactly 48 hours before a confirmed check-in', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2099-12-01T00:00:00.000Z'));
    tx.hotelReservation.findFirst.mockResolvedValue({
      id: reservationId,
      status: HotelReservationStatus.confirmed,
      checkInDate: new Date('2099-12-03T00:00:00.000Z'),
    });

    try {
      await expect(
        service.cancelPublic({ bookingReference: 'HTL123', phone: '+1234567890' }),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(tx.hotelReservation.update).not.toHaveBeenCalled();
      expect(tx.hotelReservation.updateMany).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });

  it('allows booking room types without images when rooms are available', async () => {
    prisma.roomType.findFirst.mockResolvedValue({
      maxAdults: 2,
      maxChildren: 1,
      basePrice: new Prisma.Decimal('250.00'),
    });
    availability.findAvailableRooms.mockResolvedValue([]);

    await expect(
      service.createPublic({
        roomTypeId: 'type-id',
        checkInDate: '2099-12-01',
        checkOutDate: '2099-12-03',
        adults: 1,
        customer: { name: 'Guest', phone: '+1234567890' },
      }),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(prisma.roomType.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'type-id' },
      }),
    );
    expect(availability.findAvailableRooms).toHaveBeenCalledOnce();
  });

  it('rejects admin status changes if the status changed after it was read', async () => {
    tx.hotelReservation.findUnique.mockResolvedValueOnce({
      id: reservationId,
      status: HotelReservationStatus.confirmed,
    });
    tx.hotelReservation.updateMany.mockResolvedValueOnce({ count: 0 });

    await expect(service.checkIn(7, reservationId)).rejects.toThrow(
      'Booking status changed, refresh and retry',
    );

    expect(tx.hotelReservation.updateMany).toHaveBeenCalledWith({
      where: { id: reservationId, status: HotelReservationStatus.confirmed },
      data: { status: HotelReservationStatus.checked_in },
    });
    expect(tx.auditLog.create).not.toHaveBeenCalled();
  });

  it('rejects public cancellation if the status changed after it was read', async () => {
    tx.hotelReservation.findFirst.mockResolvedValueOnce({
      id: reservationId,
      status: HotelReservationStatus.pending,
      checkInDate: new Date('2099-12-03T00:00:00.000Z'),
    });
    tx.hotelReservation.updateMany.mockResolvedValueOnce({ count: 0 });

    await expect(
      service.cancelPublic({ bookingReference: 'HTL123', phone: '+1234567890' }),
    ).rejects.toBeInstanceOf(ConflictException);
    expect(tx.hotelReservation.updateMany).toHaveBeenCalledWith({
      where: { id: reservationId, status: HotelReservationStatus.pending },
      data: { status: HotelReservationStatus.cancelled },
    });
  });
});
