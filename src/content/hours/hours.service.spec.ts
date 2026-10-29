import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { HoursService } from './hours.service.js';

const t = (hhmm: string) => new Date(`1970-01-01T${hhmm}:00.000Z`);
const week = (over: Record<number, object> = {}) =>
  [0, 1, 2, 3, 4, 5, 6].map((d) => ({ day_of_week: d, is_closed: false, open_time: '12:00', close_time: '21:00', ...over[d] }));

function build(stored: { day_of_week: number; open_time: Date; close_time: Date; is_closed: boolean; id: number }[] = []) {
  const tx = {
    openingHours: {
      upsert: vi.fn(async ({ where, create }: any) => ({ id: where.day_of_week + 1, ...create })),
    },
    auditLog: { create: vi.fn() },
  };
  const prisma = {
    openingHours: { findMany: vi.fn(async () => stored) },
    $transaction: vi.fn(async (fn: (x: typeof tx) => unknown) => fn(tx)),
  };
  const access = { assertCanManage: vi.fn(async () => undefined) };
  return { svc: new HoursService(prisma as never, access as never), prisma, tx, access };
}

describe('HoursService', () => {
  it('saves the full week and returns HH:mm strings in day order', async () => {
    const { svc, tx } = build();
    const out = await svc.update(1, { days: week({ 1: { is_closed: true } }) });
    expect(tx.openingHours.upsert).toHaveBeenCalledTimes(7);
    expect(out).toHaveLength(7);
    expect(out[3]).toMatchObject({ day_of_week: 3, open_time: '12:00', close_time: '21:00', is_closed: false });
    expect(out[1].is_closed).toBe(true);
  });

  it('writes times the way reservations read them (UTC Date on a TIME column)', async () => {
    const { svc, tx } = build();
    await svc.update(1, { days: week() });
    const call = tx.openingHours.upsert.mock.calls[0][0];
    expect(call.update.open_time.toISOString()).toBe('1970-01-01T12:00:00.000Z');
    expect(call.where).toEqual({ day_of_week: 0 }); // keyed by the unique day, never recreates rows
  });

  it('keeps stored times for a closed day that omits them', async () => {
    const { svc, tx } = build([{ id: 3, day_of_week: 2, open_time: t('10:00'), close_time: t('18:00'), is_closed: false }]);
    await svc.update(1, { days: week({ 2: { is_closed: true, open_time: undefined, close_time: undefined } }) });
    const call = tx.openingHours.upsert.mock.calls.find((c: any) => c[0].where.day_of_week === 2)![0];
    expect(call.update.is_closed).toBe(true);
    expect(call.update.open_time.toISOString()).toBe('1970-01-01T10:00:00.000Z');
  });

  it('rejects duplicate days, and close not after open', async () => {
    const { svc, prisma } = build();
    const dup = week();
    dup[6] = { ...dup[6], day_of_week: 0 };
    await expect(svc.update(1, { days: dup })).rejects.toBeInstanceOf(BadRequestException);
    await expect(svc.update(1, { days: week({ 4: { open_time: '21:00', close_time: '12:00' } }) })).rejects.toThrow(/day 4/);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('is for owners/admins only', async () => {
    const { svc, access, prisma } = build();
    access.assertCanManage.mockRejectedValue(new ForbiddenException());
    await expect(svc.update(1, { days: week() })).rejects.toBeInstanceOf(ForbiddenException);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('public view exposes only the schedule', async () => {
    const { svc } = build([{ id: 9, day_of_week: 1, open_time: t('09:00'), close_time: t('17:30'), is_closed: false }]);
    expect(await svc.getPublic()).toEqual([{ day_of_week: 1, is_closed: false, open_time: '09:00', close_time: '17:30' }]);
  });
});
