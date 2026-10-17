import { ConflictException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { ReservationsService } from './reservations.service.js';

const dto = {
  first_name: 'A', last_name: 'B', phone_number: '0911223344',
  table_id: 1, reservation_date: '2099-01-01',
  start_time: '18:00', end_time: '19:00',
} as any;

function build(opts: { clash?: boolean; createError?: Error } = {}) {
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
    table: { findUnique: async () => ({ table_id: 1, status: 'available' }) },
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

  it('queries for any overlapping booking on the same table and date', async () => {
    const { service, tx } = build();
    await service.create(dto);
    const where = tx.reservation.findFirst.mock.calls[0][0].where;
    expect(where.table_id).toBe(1);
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
