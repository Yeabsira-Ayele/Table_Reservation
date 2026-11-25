import { ConflictException, ForbiddenException, Logger } from '@nestjs/common';
import { AdminRole } from '@prisma/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HotelRoomTypesService } from './hotel-room-types.service.js';

describe('HotelRoomTypesService', () => {
  const roomType = {
    id: '98b6f8b2-6ea9-4cec-a61d-ae2ef24cb3fe',
    name: 'Standard',
    description: null,
    maxAdults: 2,
    maxChildren: 0,
    basePrice: { toFixed: () => '100.00' },
  };
  const tx = {
    roomType: { create: vi.fn() },
    roomTypeImage: {
      count: vi.fn(),
      create: vi.fn(),
      findFirst: vi.fn(),
      findMany: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    $queryRaw: vi.fn(),
    auditLog: { create: vi.fn() },
  };
  const prisma = {
    admin: { findUnique: vi.fn() },
    roomType: { findMany: vi.fn(), findUnique: vi.fn(), findFirst: vi.fn() },
    $transaction: vi.fn((callback: (transaction: typeof tx) => unknown) => callback(tx)),
  };
  const storage = {
    upload: vi.fn(),
    delete: vi.fn(),
  };
  let service: HotelRoomTypesService;

  beforeEach(() => {
    vi.clearAllMocks();
    tx.roomType.create.mockReset();
    tx.roomTypeImage.count.mockReset();
    tx.roomTypeImage.create.mockReset();
    service = new HotelRoomTypesService(prisma as never, storage as never);
    prisma.admin.findUnique.mockResolvedValue({
      role: AdminRole.admin,
      is_active: true,
    });
    prisma.roomType.findUnique.mockResolvedValue({ id: roomType.id });
    tx.auditLog.create.mockResolvedValue({});
    tx.$queryRaw.mockResolvedValue([{ id: roomType.id }]);
    storage.delete.mockResolvedValue(undefined);
  });

  it('creates room types with a normalized name and default child capacity', async () => {
    prisma.roomType.findFirst.mockResolvedValue(null);
    const created = { ...roomType, name: 'Standard', maxChildren: 0 };
    tx.roomType.create.mockResolvedValue(created);

    await expect(
      service.create(17, {
        name: ' Standard ',
        maxAdults: 2,
        basePrice: 100,
      }),
    ).resolves.toMatchObject({ name: 'Standard', basePrice: '100.00' });
    expect(tx.roomType.create).toHaveBeenCalledWith({
      data: {
        name: 'Standard',
        description: null,
        maxAdults: 2,
        maxChildren: 0,
        basePrice: expect.anything(),
      },
    });
    expect(tx.auditLog.create).toHaveBeenCalledOnce();
  });

  it('adds hasImages to admin room type list and detail', async () => {
    prisma.roomType.findMany.mockResolvedValue([
      {
        ...roomType,
        images: [],
        amenities: [],
        _count: { rooms: 2, images: 0 },
      },
    ]);
    prisma.roomType.findUnique.mockResolvedValueOnce({
      ...roomType,
      images: [],
      amenities: [],
      _count: { rooms: 2, images: 1 },
    });

    await expect(service.listAdmin()).resolves.toMatchObject([{ hasImages: false }]);
    await expect(service.getAdmin(roomType.id)).resolves.toMatchObject({
      hasImages: true,
    });
  });

  it('rejects a sixth image and removes the newly uploaded cloud image', async () => {
    prisma.roomType.findUnique.mockResolvedValue({ id: roomType.id });
    prisma.roomType.findFirst.mockResolvedValue(null);
    storage.upload.mockResolvedValue({
      url: 'https://res.cloudinary.com/test/image/upload/v1/hotel/room-types/new.webp',
      publicId: 'hotel/room-types/new',
    });
    tx.roomTypeImage.count.mockResolvedValue(5);

    await expect(
      service.addImage(17, roomType.id, {
        buffer: Buffer.from([0xff, 0xd8, 0xff]),
        size: 3,
        mimetype: 'image/jpeg',
      }),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(tx.roomTypeImage.count).toHaveBeenCalledWith({
      where: { roomTypeId: roomType.id },
    });
    expect(tx.roomTypeImage.create).not.toHaveBeenCalled();
    expect(storage.delete).toHaveBeenCalledWith('hotel/room-types/new');
  });

  it('prevents staff from creating or changing room types', async () => {
    prisma.admin.findUnique.mockResolvedValue({
      role: AdminRole.staff,
      is_active: true,
    });

    await expect(
      service.create(17, { name: 'Standard', maxAdults: 2, basePrice: 100 }),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('filters public room types by every requested active amenity', async () => {
    prisma.roomType.findMany.mockResolvedValue([
      {
        ...roomType,
        images: [{ id: 'image-1', url: 'https://images.example/room.webp', sortOrder: 0 }],
        amenities: [{ amenity: { id: 'amenity-1', name: 'WiFi', icon: 'wifi' } }],
      },
    ]);

    await expect(
      service.listPublic([
        'f7346b2b-1595-4311-b838-1159200b54c2',
        'f7346b2b-1595-4311-b838-1159200b54c3',
      ]),
    ).resolves.toMatchObject([
      {
        basePrice: '100.00',
        capacity: { maxAdults: 2, maxChildren: 0 },
        coverImage: { id: 'image-1' },
        amenities: [{ name: 'WiFi' }],
      },
    ]);
    expect(prisma.roomType.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          AND: [
            {
              amenities: {
                some: {
                  amenityId: 'f7346b2b-1595-4311-b838-1159200b54c2',
                  amenity: { isActive: true },
                },
              },
            },
            {
              amenities: {
                some: {
                  amenityId: 'f7346b2b-1595-4311-b838-1159200b54c3',
                  amenity: { isActive: true },
                },
              },
            },
          ],
        },
      }),
    );
  });

  it('caps public room type lookups used by image pre-warming', async () => {
    prisma.roomType.findMany.mockResolvedValue([]);

    await service.listPublic([], 3);

    expect(prisma.roomType.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ orderBy: { name: 'asc' }, take: 3 }),
    );
  });

  it('loads public room type details without requiring an image', async () => {
    prisma.roomType.findFirst.mockResolvedValue({
      ...roomType,
      images: [],
      amenities: [],
    });

    await expect(service.getPublic(roomType.id)).resolves.toMatchObject({
      basePrice: '100.00',
      capacity: { maxAdults: 2, maxChildren: 0 },
      images: [],
      amenities: [],
    });
    expect(prisma.roomType.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: roomType.id },
      }),
    );
  });

  it('refuses to delete the last image before touching cloud storage', async () => {
    tx.roomTypeImage.findFirst.mockResolvedValue({
      id: 'a8e86111-28dd-4b9b-a7ec-9a7f69a1210d',
      publicId: 'hotel/room-types/last',
      sortOrder: 0,
    });
    tx.roomTypeImage.count.mockResolvedValue(1);

    await expect(
      service.deleteImage(
        17,
        roomType.id,
        'a8e86111-28dd-4b9b-a7ec-9a7f69a1210d',
      ),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(storage.delete).not.toHaveBeenCalled();
    expect(tx.roomTypeImage.delete).not.toHaveBeenCalled();
  });

  it('commits the image row and audit before attempting cloud deletion', async () => {
    const publicId = 'hotel/room-types/remove-after-commit';
    const events: string[] = [];
    const imageId = 'a8e86111-28dd-4b9b-a7ec-9a7f69a1210d';
    tx.roomTypeImage.findFirst.mockResolvedValue({
      id: imageId,
      publicId,
      sortOrder: 0,
    });
    tx.roomTypeImage.count.mockResolvedValue(2);
    tx.roomTypeImage.delete.mockImplementation(async () => {
      events.push('database-delete');
      return {};
    });
    tx.roomTypeImage.findMany.mockResolvedValue([]);
    tx.auditLog.create.mockImplementation(async () => {
      events.push('audit');
      return {};
    });
    prisma.$transaction.mockImplementationOnce(async (callback) => {
      const result = await callback(tx);
      events.push('commit');
      return result;
    });
    storage.delete.mockImplementation(async () => {
      events.push('cloud-delete');
      throw new Error('cloud unavailable');
    });
    const errorLog = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);

    try {
      await expect(service.deleteImage(17, roomType.id, imageId)).resolves.toEqual({
        id: imageId,
        deleted: true,
      });
      expect(events).toEqual(['database-delete', 'audit', 'commit', 'cloud-delete']);
      expect(errorLog).toHaveBeenCalledWith(expect.stringContaining(publicId));
    } finally {
      errorLog.mockRestore();
    }
  });
});
