import { BadRequestException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PublicContentController } from './public-content.controller.js';

function build() {
  const prisma = {
    foodCategory: { findMany: vi.fn(async () => []) },
    foodItem: { findMany: vi.fn(async () => [{ food_id: 1, name: 'Tibs', price: new Prisma.Decimal('9'), category: { category_id: 1, name: 'Main' } }]) },
    chef: { findMany: vi.fn(async () => []) },
    testimonial: { findMany: vi.fn(async () => []) },
  };
  const cache = {
    getOrSet: vi.fn(async (_key: string, loader: () => Promise<unknown>) => loader()),
  };
  return {
    ctrl: new PublicContentController(prisma as never, {} as never, {} as never, cache as never),
    prisma,
  };
}

describe('PublicContentController publishing filters', () => {
  it('menu shows only available items, priced as strings', async () => {
    const { ctrl, prisma } = build();
    const items = await ctrl.foodItems();
    expect(prisma.foodItem.findMany.mock.calls[0][0].where).toEqual({ is_available: true });
    expect(items[0].price).toBe('9.00');
    const select = prisma.foodItem.findMany.mock.calls[0][0].select;
    expect(select).not.toHaveProperty('is_available');
    expect(select).not.toHaveProperty('created_at');
  });

  it('categories only when they have an available item', async () => {
    const { ctrl, prisma } = build();
    await ctrl.categories();
    expect(prisma.foodCategory.findMany.mock.calls[0][0].where).toEqual({ items: { some: { is_available: true } } });
  });

  it('uses bounded, public-only lookups for pre-warming critical menu images', async () => {
    const { ctrl, prisma } = build();
    await ctrl.categories('1');
    expect(prisma.foodCategory.findMany.mock.calls[0][0].take).toBe(1);

    await ctrl.foodItems(undefined, '4', '3');
    expect(prisma.foodItem.findMany.mock.calls[0][0]).toMatchObject({
      where: { is_available: true, category_id: 4 },
      take: 3,
      orderBy: [{ category: { name: 'asc' } }, { sort_order: 'asc' }, { name: 'asc' }],
    });

    await ctrl.foodItems('12');
    expect(prisma.foodItem.findMany.mock.calls[1][0]).toMatchObject({
      where: { is_available: true, food_id: 12 },
      take: 1,
    });
  });

  it('rejects unbounded or ambiguous public menu lookups', async () => {
    const { ctrl } = build();
    expect(() => ctrl.categories('100')).toThrow(BadRequestException);
    await expect(ctrl.foodItems(undefined, '4')).rejects.toThrow(BadRequestException);
    await expect(ctrl.foodItems('12', undefined, '3')).rejects.toThrow(BadRequestException);
  });

  it('chefs: active only, no admin columns', async () => {
    const { ctrl, prisma } = build();
    await ctrl.chefs();
    const arg = prisma.chef.findMany.mock.calls[0][0];
    expect(arg.where).toEqual({ is_active: true });
    expect(arg.select).not.toHaveProperty('is_active');
    expect(arg.select).not.toHaveProperty('created_at');
  });

  it('looks up only active or published entities for image hints', async () => {
    const { ctrl, prisma } = build();
    await ctrl.chefs('9');
    expect(prisma.chef.findMany.mock.calls[0][0]).toMatchObject({
      where: { is_active: true, chef_id: 9 },
      take: 1,
    });

    await ctrl.testimonials('12');
    expect(prisma.testimonial.findMany.mock.calls[0][0]).toMatchObject({
      where: { is_published: true, testimonial_id: 12 },
      take: 1,
    });
  });

  it('testimonials: published only, no admin columns', async () => {
    const { ctrl, prisma } = build();
    await ctrl.testimonials();
    const arg = prisma.testimonial.findMany.mock.calls[0][0];
    expect(arg.where).toEqual({ is_published: true });
    expect(arg.select).not.toHaveProperty('is_published');
    expect(arg.select).not.toHaveProperty('updated_at');
  });
});
