import { ConflictException, ForbiddenException } from '@nestjs/common';
import {
  AdminRole,
  HotelReservationStatus,
  HotelRoomStatus,
  Prisma,
} from '@prisma/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HotelRoomsService } from './hotel-rooms.service.js';

describe('HotelRoomsService', () => {
  const roomId = 'c41f342e-8d76-4732-8d1d-bbd6b14d69b1';
  const typeId = 'e1174ad5-f6ef-49c7-a31a-9bcd9ad3f461';
  const tx = {
    roomType: { findUnique: vi.fn() },
    hotelRoom: {
      create: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    reservationRoom: { findMany: vi.fn(), count: vi.fn() },
    auditLog: { create: vi.fn() },
    $queryRaw: vi.fn(),
  };
  const prisma = {
    admin: { findUnique: vi.fn() },
    hotelRoom: { findMany: vi.fn(), findUnique: vi.fn() },
    $transaction: vi.fn(
      (callback: (transaction: typeof tx) => unknown, _options?: unknown) => callback(tx),
    ),
  };
  let service: HotelRoomsService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new HotelRoomsService(prisma as never);
    prisma.admin.findUnique.mockResolvedValue({
      role: AdminRole.admin,
      is_active: true,
    });
    tx.roomType.findUnique.mockResolvedValue({ id: typeId });
    tx.$queryRaw.mockResolvedValue([{ id: roomId }]);
    tx.auditLog.create.mockResolvedValue({});
  });

  it('filters rooms and applies skip/take pagination', async () => {
    prisma.hotelRoom.findMany.mockResolvedValue([]);

    await service.list({
      status: HotelRoomStatus.AVAILABLE,
      floor: 2,
      roomTypeId: typeId,
      skip: 10,
      take: 20,
    });

    expect(prisma.hotelRoom.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          status: HotelRoomStatus.AVAILABLE,
          floor: 2,
          roomTypeId: typeId,
        },
        skip: 10,
        take: 20,
      }),
    );
  });

  it('trims room numbers and audits room creation', async () => {
    tx.hotelRoom.create.mockResolvedValue({
      id: roomId,
      roomNumber: '101',
      roomTypeId: typeId,
      floor: 2,
      roomType: { id: typeId, name: 'Standard' },
    });

    await expect(
      service.create(17, { roomNumber: ' 101 ', roomTypeId: typeId, floor: 2 }),
    ).resolves.toMatchObject({ roomNumber: '101' });

    expect(tx.hotelRoom.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: { roomNumber: '101', roomTypeId: typeId, floor: 2 },
      }),
    );
    expect(tx.auditLog.create).toHaveBeenCalledOnce();
  });

  it('returns conflicting future reservations when a room is made unavailable', async () => {
    const reservation = {
      id: '60b8d7a2-02f8-44c8-8df9-273c54cb189f',
      bookingReference: 'HTL123',
      checkInDate: new Date('2027-01-02T00:00:00.000Z'),
      checkOutDate: new Date('2027-01-04T00:00:00.000Z'),
      status: 'confirmed',
    };
    tx.hotelRoom.findUnique.mockResolvedValue({
      id: roomId,
      status: HotelRoomStatus.AVAILABLE,
    });
    tx.reservationRoom.findMany.mockResolvedValue([{ reservation }]);

    await expect(
      service.updateStatus(17, roomId, HotelRoomStatus.UNAVAILABLE),
    ).rejects.toMatchObject({
      response: expect.objectContaining({
        conflictingReservations: [reservation],
      }),
    });
    expect(prisma.$transaction).toHaveBeenCalledWith(
      expect.any(Function),
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
    expect(tx.hotelRoom.update).not.toHaveBeenCalled();
  });

  it('returns a conflict when the serializable room status transaction fails', async () => {
    prisma.$transaction.mockRejectedValueOnce(
      new Prisma.PrismaClientKnownRequestError('serialization failure', {
        code: 'P2034',
        clientVersion: 'test',
      }),
    );

    await expect(
      service.updateStatus(17, roomId, HotelRoomStatus.UNAVAILABLE),
    ).rejects.toThrow('Room status or reservations changed concurrently');
    expect(prisma.$transaction).toHaveBeenCalledWith(
      expect.any(Function),
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  });

  it('still blocks maintenance while a guest is checked in past the planned checkout date', async () => {
    tx.hotelRoom.findUnique.mockResolvedValue({
      id: roomId,
      status: HotelRoomStatus.AVAILABLE,
    });
    tx.reservationRoom.findMany.mockResolvedValue([
      {
        reservation: {
          id: '60b8d7a2-02f8-44c8-8df9-273c54cb189f',
          bookingReference: 'HTL123',
          checkInDate: new Date('2026-11-10T00:00:00.000Z'),
          checkOutDate: new Date('2026-11-12T00:00:00.000Z'),
          status: HotelReservationStatus.checked_in,
        },
      },
    ]);

    await expect(
      service.updateStatus(17, roomId, HotelRoomStatus.MAINTENANCE),
    ).rejects.toMatchObject({
      response: expect.objectContaining({
        conflictingReservations: [
          expect.objectContaining({ status: HotelReservationStatus.checked_in }),
        ],
      }),
    });
  });

  it('rejects staff writes', async () => {
    prisma.admin.findUnique.mockResolvedValue({
      role: AdminRole.staff,
      is_active: true,
    });

    await expect(
      service.create(17, { roomNumber: '101', roomTypeId: typeId }),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('blocks deletion when the room has any reservation history', async () => {
    tx.reservationRoom.count.mockResolvedValue(1);

    await expect(service.delete(17, roomId)).rejects.toBeInstanceOf(ConflictException);
    await expect(service.delete(17, roomId)).rejects.toThrow(/UNAVAILABLE instead/);
    expect(tx.hotelRoom.delete).not.toHaveBeenCalled();
  });
});
