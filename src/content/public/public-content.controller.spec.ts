import { Prisma } from '@prisma/client';
import { PublicContentController } from './public-content.controller.js';

function build() {
  const prisma = {
    foodCategory: { findMany: vi.fn(async () => []) },
    foodItem: { findMany: vi.fn(async () => [{ food_id: 1, name: 'Tibs', price: new Prisma.Decimal('9'), category: { category_id: 1, name: 'Main' } }]) },
    chef: { findMany: vi.fn(async () => []) },
    testimonial: { findMany: vi.fn(async () => []) },
  };
  return { ctrl: new PublicContentController(prisma as never, {} as never, {} as never), prisma };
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

  it('chefs: active only, no admin columns', async () => {
    const { ctrl, prisma } = build();
    await ctrl.chefs();
    const arg = prisma.chef.findMany.mock.calls[0][0];
    expect(arg.where).toEqual({ is_active: true });
    expect(arg.select).not.toHaveProperty('is_active');
    expect(arg.select).not.toHaveProperty('created_at');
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
