import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import { AdminService } from './admin.service.js';
import { BadRequestException, ForbiddenException } from '@nestjs/common';
import {
  AdminRole,
  ItemCategory,
  ItemStatus,
  ReservationStatus,
} from '@prisma/client';

function availabilityService(
  category: ItemCategory = ItemCategory.SEATING,
  role: AdminRole = AdminRole.admin,
) {
  const item = {
    id: '10000000-0000-4000-8000-000000000001',
    name: 'Table',
    category,
    status: ItemStatus.AVAILABLE,
    retiredAt: null,
  };
  const tx = {
    item: {
      findUnique: vi.fn(async () => item),
      update: vi.fn(async () => ({ ...item, status: ItemStatus.UNAVAILABLE })),
    },
    auditLog: { create: vi.fn(async () => undefined) },
  };
  const prisma: any = {
    admin: { findUnique: vi.fn(async () => ({ role, is_active: true })) },
    item: { findUnique: vi.fn(async () => item) },
    $transaction: async (callback: (client: any) => unknown) => callback(tx),
  };
  return { service: new AdminService(prisma), tx, prisma };
}

function reservationService(currentStatus: ReservationStatus) {
  const tx = {
    bookingGroup: {
      findUnique: vi.fn(async () => ({ id: 'booking-id', status: currentStatus })),
      update: vi.fn(async ({ data }: any) => ({ id: 'booking-id', ...data })),
    },
    auditLog: { create: vi.fn(async () => undefined) },
  };
  const prisma: any = {
    admin: {
      findUnique: vi.fn(async () => ({
        admin_id: 1,
        role: AdminRole.admin,
        is_active: true,
      })),
    },
    bookingGroup: {
      findUnique: vi.fn(() => {
        throw new Error('Status must be read inside the transaction');
      }),
    },
    $transaction: async (callback: (client: any) => unknown) => callback(tx),
  };
  return { service: new AdminService(prisma), tx, prisma };
}

describe('AdminService', () => {
  let service: AdminService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AdminService, { provide: PrismaService, useValue: {} }],
    }).compile();

    service = module.get<AdminService>(AdminService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('updates and audits availability for a bookable item', async () => {
    const { service, tx } = availabilityService();
    await service.updateItemAvailability(
      1,
      '10000000-0000-4000-8000-000000000001',
      ItemStatus.UNAVAILABLE,
    );
    expect(tx.item.update).toHaveBeenCalledOnce();
    expect(tx.auditLog.create).toHaveBeenCalledOnce();
  });

  it('rejects availability changes for non-bookable items', async () => {
    const { service } = availabilityService(ItemCategory.COMPOUND_SEATING);
    await expect(
      service.updateItemAvailability(
        1,
        '10000000-0000-4000-8000-000000000001',
        ItemStatus.UNAVAILABLE,
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects availability changes by staff', async () => {
    const { service } = availabilityService(ItemCategory.SEATING, AdminRole.staff);
    await expect(
      service.updateItemAvailability(
        1,
        '10000000-0000-4000-8000-000000000001',
        ItemStatus.UNAVAILABLE,
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('allows valid reservation status transitions from the transactional status', async () => {
    const { service, tx, prisma } = reservationService(ReservationStatus.pending);
    await service.updateReservationStatus(
      1,
      'booking-id',
      ReservationStatus.confirmed,
    );
    expect(tx.bookingGroup.findUnique).toHaveBeenCalledOnce();
    expect(prisma.bookingGroup.findUnique).not.toHaveBeenCalled();
    expect(tx.auditLog.create).toHaveBeenCalledOnce();
  });

  it('rejects invalid reservation status transitions without updating', async () => {
    const { service, tx } = reservationService(ReservationStatus.pending);
    await expect(
      service.updateReservationStatus(
        1,
        'booking-id',
        ReservationStatus.seated,
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(tx.bookingGroup.update).not.toHaveBeenCalled();
    expect(tx.auditLog.create).not.toHaveBeenCalled();
  });

  it('filters and paginates administrator reservations', async () => {
    const findMany = vi.fn(async () => []);
    const service = new AdminService({ bookingGroup: { findMany } } as never);
    await service.getReservations({
      date: '2027-01-02',
      status: ReservationStatus.confirmed,
      skip: 10,
      take: 25,
    });
    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          date: new Date('2027-01-02T00:00:00.000Z'),
          status: ReservationStatus.confirmed,
        },
        skip: 10,
        take: 25,
        include: { items: { include: { item: true } } },
      }),
    );
  });
});
