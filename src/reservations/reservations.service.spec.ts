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

function build({ clash = false, capacity = 4 } = {}) {
  const item = {
    id: dto.item_ids[0],
    category: ItemCategory.SEATING,
    status: ItemStatus.AVAILABLE,
    chairCount: capacity,
  };
  const groupCreate = vi.fn(async ({ data }: any) => ({
    id: 'group-id',
    mode: data.mode,
    items: data.items.create,
  }));
  const tx = {
    bookingItem: {
      findMany: vi.fn(async () => (clash ? [{ itemId: item.id }] : [])),
    },
    bookingGroup: { create: groupCreate },
  };
  const prisma: any = {
    item: { findMany: vi.fn(async () => [item]) },
    blackoutDate: { findUnique: vi.fn(async () => null) },
    openingHours: { findUnique: vi.fn(async () => null) },
    $transaction: async (callback: (client: any) => unknown) => callback(tx),
  };
  return { service: new ReservationsService(prisma), tx, groupCreate };
}

describe('ReservationsService booking groups', () => {
  it('creates a solo booking group with denormalized booking items', async () => {
    const { service, groupCreate } = build();
    await service.create(dto);
    const createData = groupCreate.mock.calls[0][0].data;
    expect(createData.mode).toBe(BookingMode.SOLO);
    expect(createData.guestName).toBe('Ada Lovelace');
    expect(createData.items.create).toHaveLength(1);
    expect(createData.items.create[0]).toMatchObject({
      itemId: dto.item_ids[0],
      date: new Date('2099-01-01T00:00:00.000Z'),
    });
  });

  it('rejects overlapping bookings for any selected item', async () => {
    const { service, groupCreate } = build({ clash: true });
    await expect(service.create(dto)).rejects.toBeInstanceOf(ConflictException);
    expect(groupCreate).not.toHaveBeenCalled();
  });

  it('rejects a party larger than selected item capacity', async () => {
    const { service } = build({ capacity: 1 });
    await expect(service.create({ ...dto, party_size: 2 })).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('rejects duplicate item ids', async () => {
    const { service } = build();
    await expect(
      service.create({ ...dto, item_ids: [dto.item_ids[0], dto.item_ids[0]] }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
