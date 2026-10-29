import { ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { FoodService } from './food.service.js';

function build() {
  const tx = {
    foodCategory: { create: vi.fn(), update: vi.fn(), delete: vi.fn() },
    foodItem: { create: vi.fn(), update: vi.fn(), delete: vi.fn() },
    auditLog: { create: vi.fn(async () => ({})) },
  };
  const prisma = {
    foodCategory: { findFirst: vi.fn(), findUnique: vi.fn(), findMany: vi.fn() },
    foodItem: { findUnique: vi.fn(), findMany: vi.fn() },
    $transaction: vi.fn(async (fn: (t: typeof tx) => unknown) => fn(tx)),
  };
  const access = { assertCanManage: vi.fn(async () => undefined) };
  const images = { releaseIfUnused: vi.fn(async () => undefined) };
  const svc = new FoodService(prisma as never, access as never, images as never);
  return { svc, prisma, tx, access, images };
}

const item = (over = {}) => ({
  food_id: 5, category_id: 1, name: 'Tibs', description: null, photo_url: 'https://old/x.jpg',
  price: new Prisma.Decimal('12.5'), is_available: true, sort_order: 0,
  category: { category_id: 1, name: 'Main' }, ...over,
});

describe('FoodService - categories', () => {
  it('blocks every write for non-managers before touching the database', async () => {
    const { svc, access, prisma } = build();
    access.assertCanManage.mockRejectedValue(new ForbiddenException());
    await expect(svc.createCategory(9, { name: 'Drinks' })).rejects.toBeInstanceOf(ForbiddenException);
    await expect(svc.deleteCategory(9, 1)).rejects.toBeInstanceOf(ForbiddenException);
    expect(prisma.foodCategory.findFirst).not.toHaveBeenCalled();
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('rejects a duplicate name (case-insensitive lookup)', async () => {
    const { svc, prisma } = build();
    prisma.foodCategory.findFirst.mockResolvedValue({ category_id: 2 });
    await expect(svc.createCategory(1, { name: ' drinks ' })).rejects.toBeInstanceOf(ConflictException);
    expect(prisma.foodCategory.findFirst.mock.calls[0][0].where.name).toEqual({ equals: 'drinks', mode: 'insensitive' });
  });

  it('maps a race on the unique index to 409', async () => {
    const { svc, prisma, tx } = build();
    prisma.foodCategory.findFirst.mockResolvedValue(null);
    tx.foodCategory.create.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('dup', { code: 'P2002', clientVersion: 'x' }),
    );
    await expect(svc.createCategory(1, { name: 'Drinks' })).rejects.toBeInstanceOf(ConflictException);
  });

  it('creates and audits a category', async () => {
    const { svc, prisma, tx } = build();
    prisma.foodCategory.findFirst.mockResolvedValue(null);
    tx.foodCategory.create.mockResolvedValue({ category_id: 3, name: 'Drinks' });
    await expect(svc.createCategory(1, { name: 'Drinks' })).resolves.toEqual({ category_id: 3, name: 'Drinks' });
    expect(tx.auditLog.create).toHaveBeenCalled();
  });

  it('refuses to delete a category that still has items', async () => {
    const { svc, prisma, tx } = build();
    prisma.foodCategory.findUnique.mockResolvedValue({ category_id: 1, name: 'Main', _count: { items: 2 } });
    await expect(svc.deleteCategory(1, 1)).rejects.toThrow(/2 food items/);
    expect(tx.foodCategory.delete).not.toHaveBeenCalled();
  });

  it('deletes an empty category and 404s an unknown one', async () => {
    const { svc, prisma, tx } = build();
    prisma.foodCategory.findUnique.mockResolvedValueOnce(null);
    await expect(svc.deleteCategory(1, 99)).rejects.toBeInstanceOf(NotFoundException);
    prisma.foodCategory.findUnique.mockResolvedValueOnce({ category_id: 1, name: 'Main', _count: { items: 0 } });
    tx.foodCategory.delete.mockResolvedValue({ category_id: 1 });
    await expect(svc.deleteCategory(1, 1)).resolves.toBeTruthy();
  });
});

describe('FoodService - items', () => {
  it('rejects an unknown category on create', async () => {
    const { svc, prisma } = build();
    prisma.foodCategory.findUnique.mockResolvedValue(null);
    await expect(svc.createItem(1, { category_id: 9, name: 'X', price: 1 })).rejects.toBeInstanceOf(NotFoundException);
  });

  it('creates an item and returns the price as a 2-decimal string', async () => {
    const { svc, prisma, tx } = build();
    prisma.foodCategory.findUnique.mockResolvedValue({ category_id: 1 });
    tx.foodItem.create.mockResolvedValue(item());
    const out = await svc.createItem(1, { category_id: 1, name: 'Tibs', price: 12.5 });
    expect(out.price).toBe('12.50');
    expect(out.category.name).toBe('Main');
    expect(tx.foodItem.create.mock.calls[0][0].data.is_available).toBe(true);
  });

  it('deletes the replaced photo only AFTER the update committed', async () => {
    const { svc, prisma, tx, images } = build();
    prisma.foodItem.findUnique.mockResolvedValue(item());
    tx.foodItem.update.mockResolvedValue(item({ photo_url: 'https://new/y.jpg' }));
    await svc.updateItem(1, 5, { photo_url: 'https://new/y.jpg' });
    expect(images.releaseIfUnused).toHaveBeenCalledWith('https://old/x.jpg');
    expect(tx.foodItem.update.mock.invocationCallOrder[0]).toBeLessThan(images.releaseIfUnused.mock.invocationCallOrder[0]);
  });

  it('keeps the old photo when the update fails', async () => {
    const { svc, prisma, tx, images } = build();
    prisma.foodItem.findUnique.mockResolvedValue(item());
    tx.foodItem.update.mockRejectedValue(new Error('db error'));
    await expect(svc.updateItem(1, 5, { photo_url: 'https://new/y.jpg' })).rejects.toThrow('db error');
    expect(images.releaseIfUnused).not.toHaveBeenCalled();
  });

  it('does not touch images when the photo is unchanged', async () => {
    const { svc, prisma, tx, images } = build();
    prisma.foodItem.findUnique.mockResolvedValue(item());
    tx.foodItem.update.mockResolvedValue(item({ name: 'Renamed' }));
    await svc.updateItem(1, 5, { name: 'Renamed' });
    expect(images.releaseIfUnused).not.toHaveBeenCalled();
  });

  it('toggles availability and deletes with cleanup after commit', async () => {
    const { svc, prisma, tx, images } = build();
    prisma.foodItem.findUnique.mockResolvedValue(item());
    tx.foodItem.update.mockResolvedValue(item({ is_available: false }));
    expect((await svc.setItemAvailability(1, 5, false)).is_available).toBe(false);
    await svc.deleteItem(1, 5);
    expect(images.releaseIfUnused).toHaveBeenCalledWith('https://old/x.jpg');
  });

  it('404s unknown items', async () => {
    const { svc, prisma } = build();
    prisma.foodItem.findUnique.mockResolvedValue(null);
    await expect(svc.updateItem(1, 5, { name: 'x' })).rejects.toBeInstanceOf(NotFoundException);
    await expect(svc.deleteItem(1, 5)).rejects.toBeInstanceOf(NotFoundException);
  });
});
