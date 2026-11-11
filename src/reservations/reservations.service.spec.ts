import { BadRequestException, ConflictException } from '@nestjs/common';
import {
  BookingMode,
  ItemCategory,
  ItemStatus,
} from '@prisma/client';
import { ReservationsService } from './reservations.service.js';

const dto = {
  first_name: 'Ada',
  last_name: 'Lovelace',
  phone_number: '+15551234567',
  item_ids: ['10000000-0000-4000-8000-000000000001'],
  party_size: 2,
  reservation_date: '2099-01-01',
  start_time: '18:00',
  end_time: '19:00',
};

function build({
  clash = false,
  capacity = 4,
  itemCount = 1,
  parentUnavailable = false,
  closingTime,
  typeKey = 'table-4',
}: {
  clash?: boolean;
  capacity?: number;
  itemCount?: number;
  parentUnavailable?: boolean;
  closingTime?: string;
  typeKey?: string;
} = {}) {
  const ids = [
    dto.item_ids[0],
    ...Array.from({ length: Math.max(0, itemCount - 1) }, (_, index) =>
      `10000000-0000-4000-8000-${String(index + 2).padStart(12, '0')}`,
    ),
  ];
  const items = ids.map((id) => ({
    id,
    typeKey,
    name: `Item ${id}`,
    category: parentUnavailable ? ItemCategory.SEAT : ItemCategory.SEATING,
    status: ItemStatus.AVAILABLE,
    chairCount: capacity,
    parent: parentUnavailable ? { status: ItemStatus.UNAVAILABLE } : null,
  }));
  const groupCreate = vi.fn(async ({ data }: any) => ({
    id: 'group-id',
    mode: data.mode,
    items: data.items.create,
  }));
  const customerUpsert = vi.fn(async () => ({ id: 'customer-id' }));
  const tx = {
    bookingItem: {
      findMany: vi.fn(async () => (clash ? [{ itemId: ids[1] ?? ids[0] }] : [])),
    },
    customer: { upsert: customerUpsert },
    bookingGroup: { create: groupCreate },
  };
  const prisma: any = {
    item: { findMany: vi.fn(async () => items) },
    blackoutDate: { findUnique: vi.fn(async () => null) },
    openingHours: {
      findUnique: vi.fn(async () =>
        closingTime
          ? {
              open_time: new Date('1970-01-01T09:00:00.000Z'),
              close_time: new Date(`1970-01-01T${closingTime}:00.000Z`),
              is_closed: false,
            }
          : null,
      ),
    },
    $transaction: async (callback: (client: any) => unknown) => callback(tx),
  };
  const settings = { get: vi.fn(async () => ({
    maxItemsPerGroup: 10,
    maxGuestsPerGroup: 30,
    bookingProtectionEnabled: false,
  })) };
  return {
    service: new ReservationsService(prisma, settings as never),
    tx,
    groupCreate,
    customerUpsert,
    settings,
    prisma,
  };
}

describe('ReservationsService booking groups', () => {
  it('returns anonymous seated guest counts by unit for the requested date', async () => {
    const bookings = [
      {
        partySize: 4,
        items: [
          { item: { id: 'table-one', typeKey: 'table-2', chairCount: 2 } },
          { item: { id: 'table-two', typeKey: 'table-4', chairCount: 4 } },
        ],
      },
      {
        partySize: 3,
        items: [{ item: { id: 'sofa', typeKey: 'booth-sofa', chairCount: 2 } }],
      },
    ];
    const prisma = {
      bookingGroup: { findMany: vi.fn(async () => bookings) },
    };
    const service = new ReservationsService(prisma as never, {} as never);

    await expect(service.seatedGuests('2099-01-01')).resolves.toEqual({
      'table-one': 2,
      'table-two': 2,
      sofa: 3,
    });
    expect(prisma.bookingGroup.findMany).toHaveBeenCalledWith({
      where: {
        date: new Date('2099-01-01T00:00:00.000Z'),
        status: 'seated',
      },
      select: {
        partySize: true,
        items: {
          select: {
            item: { select: { id: true, typeKey: true, chairCount: true } },
          },
        },
      },
    });
  });

  it('creates a solo booking group with denormalized booking items', async () => {
    const { service, groupCreate, customerUpsert } = build();
    await service.create(dto);
    const createData = groupCreate.mock.calls[0][0].data;
    expect(customerUpsert).toHaveBeenCalledWith({
      where: { phone: dto.phone_number },
      create: {
        name: 'Ada Lovelace',
        phone: dto.phone_number,
        email: undefined,
      },
      update: { name: 'Ada Lovelace' },
      select: { id: true },
    });
    expect(createData.mode).toBe(BookingMode.SOLO);
    expect(createData.guestName).toBe('Ada Lovelace');
    expect(createData.guestPhone).toBe(dto.phone_number);
    expect(createData.customer).toEqual({ connect: { id: 'customer-id' } });
    expect(createData.items.create).toHaveLength(1);
    expect(createData.items.create[0]).toMatchObject({
      itemId: dto.item_ids[0],
      date: new Date('2099-01-01T00:00:00.000Z'),
    });
  });

  it('updates the customer with the latest name and supplied email for the same phone', async () => {
    const { service, customerUpsert, groupCreate } = build();
    await service.create({
      ...dto,
      first_name: 'Augusta',
      email: 'ada@example.com',
      phone_number: ` ${dto.phone_number} `,
    });

    expect(customerUpsert).toHaveBeenCalledWith({
      where: { phone: dto.phone_number },
      create: {
        name: 'Augusta Lovelace',
        phone: dto.phone_number,
        email: 'ada@example.com',
      },
      update: { name: 'Augusta Lovelace', email: 'ada@example.com' },
      select: { id: true },
    });
    expect(groupCreate.mock.calls[0][0].data.customer).toEqual({
      connect: { id: 'customer-id' },
    });
  });

  it('returns conflicting ids for overlapping bookings and creates nothing', async () => {
    const { service, groupCreate } = build({ clash: true });
    const error = await service.create(dto).catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(ConflictException);
    expect((error as ConflictException).getResponse()).toMatchObject({
      message: expect.any(String),
      conflictingItemIds: [dto.item_ids[0]],
    });
    expect(groupCreate).not.toHaveBeenCalled();
  });

  it('rejects a party larger than selected item capacity', async () => {
    const { service } = build({ capacity: 1 });
    await expect(service.create({ ...dto, party_size: 2 })).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('accepts a party of four for a sofa even when its stored chair count is smaller', async () => {
    const { service, groupCreate } = build({ capacity: 1, typeKey: 'sofa' });
    await expect(service.create({ ...dto, party_size: 4 })).resolves.toBeDefined();
    expect(groupCreate).toHaveBeenCalledOnce();
  });

  it('does not allow more than four guests on a sofa', async () => {
    const { service, groupCreate } = build({ capacity: 6, typeKey: 'booth-sofa' });
    await expect(service.create({ ...dto, party_size: 5 })).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(groupCreate).not.toHaveBeenCalled();
  });

  it('rejects duplicate item ids', async () => {
    const { service } = build();
    await expect(
      service.create({ ...dto, item_ids: [dto.item_ids[0], dto.item_ids[0]] }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('enforces guest limits from settings', async () => {
    const { service, settings } = build();
    settings.get.mockResolvedValue({
      maxItemsPerGroup: 10,
      maxGuestsPerGroup: 1,
      bookingProtectionEnabled: false,
    });
    await expect(service.create(dto)).rejects.toBeInstanceOf(BadRequestException);
  });

  it('enforces item limits from settings', async () => {
    const { service, settings } = build();
    settings.get.mockResolvedValue({
      maxItemsPerGroup: 1,
      maxGuestsPerGroup: 30,
      bookingProtectionEnabled: false,
    });
    await expect(
      service.create({
        ...dto,
        item_ids: [
          dto.item_ids[0],
          '10000000-0000-4000-8000-000000000002',
        ],
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects a seat when its parent is unavailable', async () => {
    const { service } = build({ parentUnavailable: true });
    await expect(service.create(dto)).rejects.toBeInstanceOf(BadRequestException);
  });

  it('validates the reservation end time against closing time', async () => {
    const { service } = build({ closingTime: '18:30' });
    await expect(service.create(dto)).rejects.toBeInstanceOf(BadRequestException);
  });

  it('validates optional mode against selected item count', async () => {
    const { service } = build({ itemCount: 2 });
    await expect(
      service.create({
        ...dto,
        mode: BookingMode.SOLO,
        item_ids: [
          dto.item_ids[0],
          '10000000-0000-4000-8000-000000000002',
        ],
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('creates no booking group when one selected unit conflicts', async () => {
    const { service, groupCreate } = build({ clash: true, itemCount: 2 });
    await expect(
      service.create({ ...dto, item_ids: [
        dto.item_ids[0],
        '10000000-0000-4000-8000-000000000002',
      ] }),
    ).rejects.toBeInstanceOf(ConflictException);
    expect(groupCreate).not.toHaveBeenCalled();
  });

  it('allows exactly one of two concurrent bookings for the same unit', async () => {
    const { service, groupCreate, tx, prisma } = build();
    let booked = false;
    tx.bookingItem.findMany.mockImplementation(async () =>
      booked ? [{ itemId: dto.item_ids[0] }] : [],
    );
    groupCreate.mockImplementation(async ({ data }: any) => {
      booked = true;
      return { id: 'group-id', mode: data.mode, items: data.items.create };
    });

    let previous = Promise.resolve();
    prisma.$transaction = async (callback: (client: any) => Promise<unknown>) => {
      const current = previous;
      let release!: () => void;
      previous = new Promise<void>((resolve) => {
        release = resolve;
      });
      await current;
      try {
        return await callback(tx);
      } finally {
        release();
      }
    };

    const results = await Promise.allSettled([
      service.create(dto),
      service.create(dto),
    ]);
    expect(results.filter((result) => result.status === 'fulfilled')).toHaveLength(1);
    expect(results.filter((result) => result.status === 'rejected')).toHaveLength(1);
    expect(groupCreate).toHaveBeenCalledOnce();
  });
});
