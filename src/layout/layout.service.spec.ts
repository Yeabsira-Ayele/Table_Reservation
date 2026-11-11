import { BadRequestException, ConflictException } from '@nestjs/common';
import { AdminRole, ItemCategory, ItemStatus } from '@prisma/client';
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
    room: { findUnique: vi.fn(async () => null) },
    item: { findMany: vi.fn(async () => []) },
    layoutDraft: {
      upsert: saved,
      findUnique: vi.fn(async () => null),
    },
  };
  return { service: new LayoutService(prisma), saved, prisma };
}

function publishHarness(protection: boolean, bookingHistory = false) {
  const liveRoom = { id: 'main', ...room, updatedAt: new Date() };
  const liveItem = {
    id: '10000000-0000-4000-8000-000000000001',
    typeKey: 'table-2',
    category: ItemCategory.SEATING,
    name: 'Booked table',
    parentId: null,
    posX: 0,
    posZ: 0,
    elevation: 0,
    rotation: 0,
    width: 0.9,
    depth: 0.9,
    height: 0.75,
    variant: null,
    color: null,
    props: null,
    chairCount: 2,
    shape: 'rect',
    status: ItemStatus.AVAILABLE as ItemStatus,
    retiredAt: null,
  };
  let liveItems: any[] = [liveItem];
  const blockingBooking = {
    itemId: liveItem.id,
    group: {
      id: 'booking-id',
      guestName: 'Ada Lovelace',
      date: new Date('2099-01-01T00:00:00.000Z'),
      startTime: new Date('1970-01-01T18:00:00.000Z'),
      endTime: new Date('1970-01-01T19:00:00.000Z'),
    },
  };
  const tx: any = {
    $executeRaw: vi.fn(async () => 1),
    room: {
      findUnique: vi.fn(async () => liveRoom),
      upsert: vi.fn(async () => liveRoom),
    },
    item: {
      findMany: vi.fn(async () => liveItems.filter((item) => item.retiredAt === null)),
      upsert: vi.fn(async () => undefined),
      updateMany: vi.fn(async () => {
        liveItems = liveItems.map((item) => ({ ...item, retiredAt: new Date() }));
        return { count: liveItems.length };
      }),
      deleteMany: vi.fn(async () => {
        liveItems = [];
        return { count: 1 };
      }),
    },
    setting: { findUnique: vi.fn(async () => ({ value: protection })) },
    bookingItem: {
      findMany: vi.fn(async (args: any) => {
        if (protection && args.where.group) return [blockingBooking];
        return bookingHistory ? [{ itemId: liveItem.id }] : [];
      }),
    },
    auditLog: { create: vi.fn(async () => undefined) },
  };
  const prisma: any = {
    admin: {
      findUnique: vi.fn(async () => ({ role: AdminRole.admin, is_active: true })),
    },
    room: { findUnique: vi.fn(async () => liveRoom) },
    item: { findMany: vi.fn(async () => liveItems) },
    layoutDraft: {
      findUnique: vi.fn(async () => null),
      upsert: vi.fn(async ({ create }: any) => ({
        base_version: create.base_version,
        data: create.data,
        updated_at: new Date(),
      })),
    },
    $transaction: vi.fn(async (callback: (client: any) => unknown) => callback(tx)),
  };
  return { service: new LayoutService(prisma), liveItem, tx, prisma };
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

  it('fills waitress defaults and accepts multiple waitresses in saved layouts', async () => {
    const { service } = build();
    const waiter = {
      id: '10000000-0000-4000-8000-000000000101',
      typeKey: 'waiter',
      category: ItemCategory.DECOR,
      name: 'Waitress',
      posX: 0,
      posZ: 0,
    };
    const saved = await service.saveDraft(1, {
      base_version: '0',
      room,
      items: [waiter],
    });
    const items = (saved.data as { items: Array<Record<string, unknown>> }).items;
    expect(items[0]).toMatchObject({
      category: ItemCategory.DECOR,
      width: 0.5,
      depth: 0.5,
      height: 1.7,
      elevation: 0,
      rotation: 0,
      props: { behavior: 'stand', speed: 0.9, wanderRadius: 3, route: [] },
    });

    const savedWithTwo = await service.saveDraft(1, {
      base_version: '0',
      room,
      items: [
        waiter,
        { ...waiter, id: '10000000-0000-4000-8000-000000000102', posX: 2 },
      ],
    });
    expect((savedWithTwo.data as { items: Array<Record<string, unknown>> }).items)
      .toHaveLength(2);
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

  it('reports an item outside the centered floor bounds with its name', async () => {
    const { service } = build();
    const error = await service.saveDraft(1, {
      base_version: '0',
      room,
      items: [{ typeKey: 'table-2', name: 'Far table', posX: 11, posZ: 0 }],
    }).catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(BadRequestException);
    expect((error as BadRequestException).getResponse()).toMatchObject({
      message: expect.any(String),
      problems: [
        { itemName: 'Far table', issue: 'outside_floor' },
      ],
    });
  });

  it('reports overlaps between unrelated items', async () => {
    const { service } = build();
    const error = await service.saveDraft(1, {
      base_version: '0',
      room,
      items: [
        { typeKey: 'table-2', name: 'First table', posX: 0, posZ: 0 },
        { typeKey: 'table-2', name: 'Second table', posX: 0, posZ: 0 },
      ],
    }).catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(BadRequestException);
    expect((error as BadRequestException).getResponse()).toMatchObject({
      problems: expect.arrayContaining([
        expect.objectContaining({ itemName: 'First table', issue: expect.stringContaining('overlaps:') }),
        expect.objectContaining({ itemName: 'Second table', issue: expect.stringContaining('overlaps:') }),
      ]),
    });
  });

  it('creates the first published room when the live layout has not been initialized', async () => {
    const { service, prisma } = build();
    let liveRoom: Record<string, unknown> | null = null;
    const tx: any = {
      $executeRaw: vi.fn(async () => 1),
      room: {
        findUnique: vi.fn(async () => liveRoom),
        upsert: vi.fn(async ({ create }: any) => {
          liveRoom = { id: 'main', ...create, updatedAt: new Date() };
          return liveRoom;
        }),
      },
      item: {
        findMany: vi.fn(async () => []),
        upsert: vi.fn(),
        updateMany: vi.fn(),
        deleteMany: vi.fn(),
      },
      setting: { findUnique: vi.fn(async () => null) },
      bookingItem: { findMany: vi.fn(async () => []) },
      auditLog: { create: vi.fn(async () => undefined) },
    };
    prisma.room.findUnique.mockResolvedValue(null);
    prisma.item.findMany.mockResolvedValue([]);
    prisma.$transaction = vi.fn(async (callback: (client: any) => unknown) =>
      callback(tx),
    );

    const response = await service.publish(1, {
      base_version: '0',
      room,
      items: [],
    });

    expect(tx.room.upsert).toHaveBeenCalledOnce();
    expect(response).toMatchObject({
      changed: true,
      room: {
        floorWidth: room.floorWidth,
        floorDepth: room.floorDepth,
      },
      items: [],
    });
  });

  it('snaps wall-mounted items to the nearest wall', async () => {
    const { service } = build();
    const result = await service.saveDraft(1, {
      base_version: '0',
      room,
      items: [{ typeKey: 'entrance', name: 'Entrance', posX: 0, posZ: 0 }],
    });
    const items = (result.data as { items: Array<Record<string, unknown>> }).items;
    expect(Math.max(Math.abs(items[0]!.posX as number), Math.abs(items[0]!.posZ as number))).toBeGreaterThan(9);
  });

  it('returns non-blocking warnings for a layout without an entrance or seating', async () => {
    const { service, prisma } = build();
    prisma.room.findUnique.mockResolvedValue({
      id: 'main',
      ...room,
      updatedAt: new Date(),
    });
    const { version } = await service.getDraft(1);
    const response = await service.publish(1, {
      base_version: version,
      room,
      items: [],
    });
    expect(response).toMatchObject({
      changed: false,
      warnings: ['No entrance item is present', 'The layout has no bookable items'],
    });
  });

  it('blocks shrinking the floor past a live item and names that item', async () => {
    const { service, prisma } = build();
    const liveItem = {
      id: '10000000-0000-4000-8000-000000000001',
      typeKey: 'table-2',
      category: ItemCategory.SEATING,
      name: 'Window table',
      parentId: null,
      posX: 9,
      posZ: 0,
      elevation: 0,
      rotation: 0,
      width: 0.9,
      depth: 0.9,
      height: 0.75,
      variant: null,
      color: null,
      props: null,
      chairCount: 2,
      shape: 'rect',
      status: 'AVAILABLE',
      retiredAt: null,
    };
    prisma.room.findUnique.mockResolvedValue({
      id: 'main',
      ...room,
      updatedAt: new Date(),
    });
    prisma.item.findMany.mockResolvedValue([liveItem]);
    const { version } = await service.getDraft(1);
    const error = await service.publish(1, {
      base_version: version,
      room: { ...room, floorWidth: 12 },
      items: [liveItem],
    }).catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(BadRequestException);
    expect((error as BadRequestException).getResponse()).toMatchObject({
      problems: [expect.objectContaining({ itemName: 'Window table', issue: 'outside_floor' })],
    });
  });

  it('resizes compound seating children while keeping existing seat ids stable', async () => {
    const { service } = build();
    const initial = await service.saveDraft(1, {
      base_version: '0',
      room,
      items: [{ typeKey: 'bar', name: 'Bar', chairCount: 3 }],
    });
    const initialItems = (initial.data as { items: Array<Record<string, unknown>> }).items;
    const initialSeats = initialItems.filter((item) => item.category === ItemCategory.SEAT);
    const bar = initialItems.find((item) => item.typeKey === 'bar')!;
    const expanded = await service.saveDraft(1, {
      base_version: '0',
      room,
      items: initialItems.map((item) =>
        item.id === bar.id ? { ...item, chairCount: 5 } : item,
      ),
    });
    const expandedItems = (expanded.data as { items: Array<Record<string, unknown>> }).items;
    const expandedSeats = expandedItems.filter((item) => item.category === ItemCategory.SEAT);
    expect(expandedSeats).toHaveLength(5);
    expect(expandedSeats.slice(0, 3).map((item) => item.id)).toEqual(
      initialSeats.map((item) => item.id),
    );

    const reduced = await service.saveDraft(1, {
      base_version: '0',
      room,
      items: expandedItems.map((item) =>
        item.id === bar.id ? { ...item, chairCount: 2 } : item,
      ),
    });
    const reducedItems = (reduced.data as { items: Array<Record<string, unknown>> }).items;
    const reducedSeats = reducedItems.filter((item) => item.category === ItemCategory.SEAT);
    expect(reducedSeats).toHaveLength(2);
    expect(reducedSeats.map((item) => item.id)).toEqual(
      initialSeats.slice(0, 2).map((item) => item.id),
    );
  });

  it('cascades a removed parent out of the draft together with its children', async () => {
    const { service } = build();
    const initial = await service.saveDraft(1, {
      base_version: '0',
      room,
      items: [{ typeKey: 'bar', name: 'Bar', chairCount: 2 }],
    });
    const initialItems = (initial.data as { items: Array<Record<string, unknown>> }).items;
    const seats = initialItems.filter((item) => item.category === ItemCategory.SEAT);
    const result = await service.saveDraft(1, {
      base_version: '0',
      room,
      items: seats,
    });
    expect((result.data as { items: unknown[] }).items).toHaveLength(0);
  });

  it.each([
    ['delete', []],
    ['shrink', [{ width: 0.6 }]],
    ['reduce chairs', [{ chairCount: 1 }]],
  ])('blocks %s when a future booking exists and protection is enabled', async (change, changes) => {
    const { service, liveItem } = publishHarness(true);
    const { version } = await service.getDraft(1);
    const items =
      changes.length === 0
        ? []
        : [{ ...liveItem, ...changes[0] }];
    const error = await service.publish(1, {
      base_version: version,
      room,
      items,
    }).catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(ConflictException);
    expect((error as ConflictException).getResponse()).toMatchObject({
      message: expect.any(String),
      blockingBookings: [{
        itemId: liveItem.id,
        itemName: 'Booked table',
        bookingId: 'booking-id',
        guestName: 'Ada Lovelace',
        date: '2099-01-01',
        startTime: '18:00',
        endTime: '19:00',
      }],
    });
  });

  it('allows a removal with booking protection disabled', async () => {
    const { service, tx, prisma } = publishHarness(false);
    const { version } = await service.getDraft(1);
    const response = await service.publish(1, {
      base_version: version,
      room,
      items: [],
    });
    expect(response).toMatchObject({ changed: true });
    expect(tx.item.deleteMany).toHaveBeenCalledOnce();
    expect(prisma.$transaction).toHaveBeenCalledWith(
      expect.any(Function),
      expect.objectContaining({
        isolationLevel: 'Serializable',
        maxWait: 10_000,
        timeout: 60_000,
      }),
    );
  });

  it('retires instead of deleting an item with booking history when protection is disabled', async () => {
    const { service, tx } = publishHarness(false, true);
    const { version } = await service.getDraft(1);
    const response = await service.publish(1, {
      base_version: version,
      room,
      items: [],
    });
    expect('summary' in response ? response.summary : undefined).toMatchObject({
      retired: [expect.any(String)],
      deleted: [],
    });
    expect(tx.item.updateMany).toHaveBeenCalledOnce();
    expect(tx.item.deleteMany).not.toHaveBeenCalled();
  });

  it('keeps a live availability change made after the draft was saved', async () => {
    const { service, liveItem } = publishHarness(false);
    const { version } = await service.getDraft(1);
    const saved = await service.saveDraft(1, {
      base_version: version,
      room,
      items: [liveItem],
    });
    const draftItems = (saved.data as { items: Array<Record<string, unknown>> }).items;
    expect(draftItems[0]).not.toHaveProperty('status');
    liveItem.status = ItemStatus.UNAVAILABLE;
    const response = await service.publish(1, {
      base_version: version,
      room,
      items: draftItems,
    });
    expect(response).toMatchObject({
      changed: false,
      items: [{ id: liveItem.id, status: ItemStatus.UNAVAILABLE }],
    });
  });

  it('records waitress layout changes in the layout publish audit log', async () => {
    const { service, liveItem, tx } = publishHarness(false);
    Object.assign(liveItem, {
      typeKey: 'waiter',
      category: ItemCategory.DECOR,
      name: 'Waitress',
      width: 0.5,
      depth: 0.5,
      height: 1.7,
      chairCount: null,
      shape: null,
      props: { behavior: 'stand', speed: 0.9, wanderRadius: 3, route: [] },
    });
    const { version } = await service.getDraft(1);
    await service.publish(1, {
      base_version: version,
      room,
      items: [{ ...liveItem, posX: 2 }],
    });

    expect(tx.auditLog.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({
        action: 'layout.publish',
        diff: expect.objectContaining({
          waitressChanges: [
            expect.objectContaining({
              action: 'updated',
              itemId: liveItem.id,
              before: expect.objectContaining({ posX: 0 }),
              after: expect.objectContaining({ posX: 2 }),
            }),
          ],
        }),
      }),
    }));
  });
});
