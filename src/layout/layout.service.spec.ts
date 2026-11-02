import { BadRequestException } from '@nestjs/common';
import { AdminRole, ItemCategory } from '@prisma/client';
import { LayoutService } from './layout.service.js';

const room = {
  floorWidth: 20,
  floorDepth: 23,
  floorFinish: 'oak',
  wallHeight: 3,
  wallThickness: 0.2,
  wallFinish: 'white',
  wallsHidden: false,
};

function build() {
  const saved = vi.fn(async ({ create }: any) => ({
    base_version: create.base_version,
    data: create.data,
    updated_at: new Date('2026-01-01T00:00:00.000Z'),
  }));
  const prisma: any = {
    admin: {
      findUnique: vi.fn(async () => ({
        role: AdminRole.admin,
        is_active: true,
      })),
    },
    item: { findMany: vi.fn(async () => []) },
    layoutDraft: { upsert: saved },
  };
  return { service: new LayoutService(prisma), saved };
}

describe('LayoutService catalog-backed drafts', () => {
  it('assigns UUIDs and generates catalog child seats for a bar', async () => {
    const { service, saved } = build();
    const result = await service.saveDraft(1, {
      base_version: '0',
      room,
      items: [
        {
          typeKey: 'bar',
          category: ItemCategory.COMPOUND_SEATING,
          name: 'Bar',
          posX: 0,
          posZ: 0,
          chairCount: 3,
        },
      ],
    });
    const items = (result.data as { items: Array<Record<string, unknown>> }).items;
    expect(items).toHaveLength(4);
    const bar = items.find((item) => item.typeKey === 'bar')!;
    const seats = items.filter((item) => item.category === ItemCategory.SEAT);
    expect(bar.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    );
    expect(seats).toHaveLength(3);
    expect(seats.every((seat) => seat.parentId === bar.id)).toBe(true);
    expect(saved).toHaveBeenCalledOnce();
  });

  it('rejects items outside their catalog chair-count limits', async () => {
    const { service } = build();
    await expect(
      service.saveDraft(1, {
        base_version: '0',
        room,
        items: [
          {
            id: '10000000-0000-4000-8000-000000000001',
            typeKey: 'bar',
            category: ItemCategory.COMPOUND_SEATING,
            name: 'Bar',
            chairCount: 99,
          },
        ],
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
