import { ConflictException, ForbiddenException } from '@nestjs/common';
import { AdminRole, Prisma } from '@prisma/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HotelAmenitiesService } from './hotel-amenities.service.js';

describe('HotelAmenitiesService', () => {
  const amenity = {
    id: '6e883900-9c96-4f2a-aa12-3f9bc56a1111',
    name: 'Free WiFi',
    icon: 'wifi',
    isActive: true,
  };
  const tx = {
    amenity: {
      create: vi.fn(),
      update: vi.fn(),
    },
    auditLog: { create: vi.fn() },
  };
  const prisma = {
    admin: { findUnique: vi.fn() },
    amenity: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      findFirst: vi.fn(),
    },
    $transaction: vi.fn((callback: (transaction: typeof tx) => unknown) => callback(tx)),
  };
  let service: HotelAmenitiesService;

  beforeEach(() => {
    vi.clearAllMocks();
    tx.amenity.create.mockReset();
    tx.amenity.update.mockReset();
    service = new HotelAmenitiesService(prisma as never);
    prisma.admin.findUnique.mockResolvedValue({
      role: AdminRole.admin,
      is_active: true,
    });
    prisma.amenity.findFirst.mockResolvedValue(null);
    tx.auditLog.create.mockResolvedValue({});
  });

  it('lists active amenities by default and includes inactive amenities on request', async () => {
    prisma.amenity.findMany.mockResolvedValue([amenity]);

    await service.list();
    await service.list(true);

    expect(prisma.amenity.findMany).toHaveBeenNthCalledWith(1, {
      where: { isActive: true },
      orderBy: { name: 'asc' },
    });
    expect(prisma.amenity.findMany).toHaveBeenNthCalledWith(2, {
      where: undefined,
      orderBy: { name: 'asc' },
    });
  });

  it('trims names, rejects case-insensitive duplicates, and audits creation', async () => {
    tx.amenity.create.mockResolvedValue(amenity);

    await service.create(17, { name: ' Free WiFi ', icon: 'wifi' });

    expect(prisma.amenity.findFirst).toHaveBeenCalledWith({
      where: { name: { equals: 'Free WiFi', mode: 'insensitive' } },
      select: { id: true },
    });
    expect(tx.amenity.create).toHaveBeenCalledWith({
      data: { name: 'Free WiFi', icon: 'wifi' },
    });
    expect(tx.auditLog.create).toHaveBeenCalledOnce();

    prisma.amenity.findFirst.mockResolvedValueOnce({ id: amenity.id });
    await expect(service.create(17, { name: 'free wifi' })).rejects.toBeInstanceOf(
      ConflictException,
    );
  });

  it('allows staff to read but forbids their writes', async () => {
    prisma.admin.findUnique.mockResolvedValue({
      role: AdminRole.staff,
      is_active: true,
    });
    prisma.amenity.findMany.mockResolvedValue([amenity]);

    await expect(service.list()).resolves.toEqual([amenity]);
    await expect(service.create(17, { name: 'Breakfast' })).rejects.toBeInstanceOf(
      ForbiddenException,
    );
  });

  it('renames an amenity and writes an audit record', async () => {
    prisma.amenity.findUnique.mockResolvedValue(amenity);
    const updated = { ...amenity, name: 'Air conditioning' };
    tx.amenity.update.mockResolvedValue(updated);

    await expect(
      service.update(17, amenity.id, { name: ' Air conditioning ' }),
    ).resolves.toEqual(updated);

    expect(tx.amenity.update).toHaveBeenCalledWith({
      where: { id: amenity.id },
      data: { name: 'Air conditioning' },
    });
    expect(tx.auditLog.create).toHaveBeenCalledOnce();
  });

  it('deactivates without deleting the amenity', async () => {
    prisma.amenity.findUnique.mockResolvedValue(amenity);
    const inactiveAmenity = { ...amenity, isActive: false };
    tx.amenity.update.mockResolvedValue(inactiveAmenity);

    await expect(service.deactivate(17, amenity.id)).resolves.toEqual(inactiveAmenity);

    expect(tx.amenity.update).toHaveBeenCalledWith({
      where: { id: amenity.id },
      data: { isActive: false },
    });
    expect(tx.auditLog.create).toHaveBeenCalledOnce();
  });

  it('converts an exact-name database uniqueness race into a conflict', async () => {
    const uniqueError = new Prisma.PrismaClientKnownRequestError('Duplicate', {
      code: 'P2002',
      clientVersion: 'test',
    });
    tx.amenity.create.mockRejectedValue(uniqueError);

    await expect(service.create(17, { name: 'Free WiFi' })).rejects.toBeInstanceOf(
      ConflictException,
    );
  });
});
