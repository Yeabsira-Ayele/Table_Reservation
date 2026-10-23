import { BadRequestException, ConflictException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { ReservationsService } from './reservations.service.js';

const dto = {
  first_name: 'A', last_name: 'B', phone_number: '0911223344',
  table_id: 1, party_size: 2, reservation_date: '2099-01-01',
  start_time: '18:00', end_time: '19:00',
} as any;

const hours = (over: object = {}) => ({
  is_closed: false,
  open_time: new Date('1970-01-01T12:00:00.000Z'),
  close_time: new Date('1970-01-01T21:00:00.000Z'),
  ...over,
});

function build(
  opts: {
    clash?: boolean;
    createError?: Error;
    table?: object;
    blackout?: object | null;
    hours?: object | null;
  } = {},
) {
  const create = vi.fn(async () => {
    if (opts.createError) throw opts.createError;
    return { reservation_id: 1 };
  });
  const tx: any = {
    reservation: {
      findFirst: vi.fn(async () => (opts.clash ? { reservation_id: 9 } : null)),
      create,
    },
    customer: { upsert: vi.fn(async () => ({ customer_id: 5 })) },
  };
  const prisma: any = {
    table: {
      findUnique: async () => ({
        table_id: 1,
        status: 'available',
        seating_capacity: 4,
        min_capacity: 1,
        ...opts.table,
      }),
    },
    blackoutDate: { findUnique: async () => opts.blackout ?? null },
    openingHours: { findUnique: async () => opts.hours ?? null },
    $transaction: async (fn: any) => fn(tx),
  };
  return { service: new ReservationsService(prisma), tx, create };
}

describe('ReservationsService.create double-booking checks', () => {
  it('books when the slot is free', async () => {
    const { service, create } = build();
    await expect(service.create(dto)).resolves.toEqual({ reservation_id: 1 });
    expect(create).toHaveBeenCalled();
  });

  it('queries for live overlapping bookings on the same table and date', async () => {
    const { service, tx } = build();
    await service.create(dto);
    const where = tx.reservation.findFirst.mock.calls[0][0].where;
    expect(where.table_id).toBe(1);
    expect(where.status.in).toEqual(['pending', 'confirmed', 'seated']);
    expect(where.start_time.lt.toISOString()).toContain('T19:00');
    expect(where.end_time.gt.toISOString()).toContain('T18:00');
  });

  it('returns 409 and creates nothing when the app-level check finds a clash', async () => {
    const { service, create, tx } = build({ clash: true });
    await expect(service.create(dto)).rejects.toBeInstanceOf(ConflictException);
    expect(create).not.toHaveBeenCalled();
    expect(tx.customer.upsert).not.toHaveBeenCalled();
  });

  it('maps a database exclusion-constraint violation (race) to 409', async () => {
    const err = new Prisma.PrismaClientUnknownRequestError(
      'conflicting key value violates exclusion constraint "reservations_no_overlap"',
      { clientVersion: 'test' },
    );
    const { service } = build({ createError: err });
    await expect(service.create(dto)).rejects.toBeInstanceOf(ConflictException);
  });

  it('does not swallow unrelated errors', async () => {
    const { service } = build({ createError: new Error('boom') });
    await expect(service.create(dto)).rejects.toThrow('boom');
  });
});

describe('ReservationsService.create new-schema rules', () => {
  it('saves party_size, source and status', async () => {
    const { service, create } = build();
    await service.create(dto);
    const data = (create.mock.calls[0] as any[])[0].data;
    expect(data.party_size).toBe(2);
    expect(data.source).toBe('web');
    expect(data.status).toBe('confirmed');
  });

  it('rejects a party larger than the table', async () => {
    const { service, create } = build({ table: { seating_capacity: 2 } });
    await expect(
      service.create({ ...dto, party_size: 3 }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(create).not.toHaveBeenCalled();
  });

  it('rejects a party smaller than the table minimum', async () => {
    const { service } = build({ table: { min_capacity: 4 } });
    await expect(service.create(dto)).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects a blackout date', async () => {
    const { service } = build({ blackout: { reason: 'Holiday' } });
    await expect(service.create(dto)).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects a day marked closed', async () => {
    const { service } = build({ hours: hours({ is_closed: true }) });
    await expect(service.create(dto)).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects a start before opening time', async () => {
    const { service } = build({ hours: hours() });
    await expect(
      service.create({ ...dto, start_time: '11:00', end_time: '12:00' }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('allows a start exactly at the last seating time', async () => {
    const { service } = build({ hours: hours() });
    await expect(
      service.create({ ...dto, start_time: '21:00', end_time: '22:00' }),
    ).resolves.toEqual({ reservation_id: 1 });
  });

  it('rejects a start after the last seating time', async () => {
    const { service } = build({ hours: hours() });
    await expect(
      service.create({ ...dto, start_time: '21:30', end_time: '22:30' }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});