import { BadRequestException } from '@nestjs/common';
import { ItemCategory, ItemStatus, ReservationStatus } from '@prisma/client';
import { TablesService } from './tables.service.js';

const time = (hhmm: string) => new Date(`1970-01-01T${hhmm}:00.000Z`);

function build(parentStatus: ItemStatus = ItemStatus.AVAILABLE) {
  const items = [
    {
      id: 'item-1',
      typeKey: 'table-2',
      category: ItemCategory.SEATING,
      name: 'Table 1',
      posX: -4,
      posZ: 0,
      elevation: 0,
      rotation: 0,
      width: 0.9,
      depth: 0.9,
      height: 0.75,
      chairCount: 2,
      shape: 'rect',
      status: ItemStatus.AVAILABLE,
      variant: null,
      color: null,
    },
    {
      id: 'item-2',
      typeKey: 'table-4',
      category: ItemCategory.SEAT,
      name: 'Table 2',
      posX: 0,
      posZ: 0,
      elevation: 0,
      rotation: 0,
      width: 1.5,
      depth: 0.9,
      height: 0.75,
      chairCount: 4,
      shape: 'rect',
      status: ItemStatus.AVAILABLE,
      variant: null,
      color: null,
      parent: { status: parentStatus },
    },
  ];
  const bookings = [
    {
      itemId: 'item-1',
      startTime: time('18:00'),
      endTime: time('19:00'),
      group: { status: ReservationStatus.confirmed },
    },
  ];
  const prisma: any = {
    item: { findMany: vi.fn(async () => items) },
    bookingItem: { findMany: vi.fn(async () => bookings) },
  };
  return { service: new TablesService(prisma), prisma, items };
}

describe('TablesService unified item availability', () => {
  it('uses item ids, status and booking-item time ranges', async () => {
    const { service } = build();
    const rows = await service.availability('2027-01-01', '18:30', '19:30');
    expect(rows.find((row) => row.id === 'item-1')?.state).toBe('reserved');
    expect(rows.find((row) => row.id === 'item-2')?.available).toBe(true);
  });

  it('uses chairCount for party-size capacity', async () => {
    const { service } = build();
    const rows = await service.availability('2027-01-01', '12:00', '13:00', 3);
    expect(rows.find((row) => row.id === 'item-1')?.state).toBe('too_small');
    expect(rows.find((row) => row.id === 'item-2')?.state).toBe('available');
  });

  it('allows parties up to four at every sofa regardless of configured chair count', async () => {
    const { service, items } = build();
    for (const [index, typeKey] of ['sofa', 'booth-sofa', 'curved-booth'].entries()) {
      items.push({
        ...items[0]!,
        id: `sofa-${index}`,
        typeKey,
        name: typeKey,
        chairCount: index === 0 ? 1 : 6,
      });
    }

    for (const partySize of [3, 4]) {
      const rows = await service.availability('2027-01-01', '12:00', '13:00', partySize);
      for (const id of ['sofa-0', 'sofa-1', 'sofa-2']) {
        expect(rows.find((row) => row.id === id)?.state).toBe('available');
        expect(rows.find((row) => row.id === id)?.chairCount).toBe(4);
      }
    }

    const tooLarge = await service.availability('2027-01-01', '12:00', '13:00', 5);
    for (const id of ['sofa-0', 'sofa-1', 'sofa-2']) {
      expect(tooLarge.find((row) => row.id === id)?.state).toBe('too_small');
    }
  });

  it('marks a SEAT unavailable when its parent is unavailable', async () => {
    const { service } = build(ItemStatus.UNAVAILABLE);
    const rows = await service.availability('2027-01-01', '12:00', '13:00');
    expect(rows.find((row) => row.id === 'item-2')?.state).toBe('unavailable');
  });

  it('rejects invalid time ranges', async () => {
    const { service } = build();
    await expect(
      service.availability('2027-01-01', '19:00', '19:00'),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
