import { AdminService } from '../admin/admin.service.js';
import { TablesService } from '../tables/tables.service.js';

// A tiny table list that honours `where: { retired_at: null }` like the database would.
const rows = [
  { table_id: 1, name: 'T1', seating_capacity: 2, min_capacity: 1, status: 'available', retired_at: null },
  { table_id: 2, name: 'T2', seating_capacity: 4, min_capacity: 1, status: 'available', retired_at: new Date('2026-10-01') },
];
const findMany = vi.fn(async (args: any = {}) =>
  rows.filter((r) => args.where?.retired_at === null ? r.retired_at === null : true),
);
const findUnique = vi.fn(async ({ where }: any) => rows.find((r) => r.table_id === where.table_id) ?? null);

const prisma: any = {
  table: { findMany, findUnique, count: vi.fn(async () => 0) },
  reservation: { findMany: async () => [] },
  // Public code must never read drafts: any access explodes.
  get layoutDraft(): never {
    throw new Error('public code must not read LAYOUT_DRAFT');
  },
};

describe('retired tables are hidden from public and admin lists', () => {
  it('GET /tables/availability does not list a retired table', async () => {
    const result = await new TablesService(prisma).availability('2027-01-01', '18:00', '19:00');
    expect(result.map((t) => t.table_id)).toEqual([1]);
  });

  it('GET /tables does not list a retired table', async () => {
    const result = await new TablesService(prisma).findAll();
    expect(result.map((t) => t.table_id)).toEqual([1]);
  });

  it('the admin table list (editor list) does not include a retired table', async () => {
    const result = await new AdminService(prisma).getTables();
    expect((result as any[]).map((t) => t.table_id)).toEqual([1]);
  });

  it('a retired table can still be looked up by id (old bookings keep their table)', async () => {
    const t = await new TablesService(prisma).findOne(2);
    expect(t.table_id).toBe(2);
  });
});
