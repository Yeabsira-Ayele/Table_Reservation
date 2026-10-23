import { BadRequestException } from '@nestjs/common';
import { TablesService } from './tables.service.js';

const t = (hhmm: string) => new Date(`1970-01-01T${hhmm}:00.000Z`);

function build(tables: any[], reservations: any[]) {
  const prisma: any = {
    table: { findMany: async () => tables },
    reservation: { findMany: async () => reservations },
  };
  return new TablesService(prisma);
}

describe('TablesService.availability', () => {
  const tables = [
    { table_id: 1, name: 'T1', seating_capacity: 2, status: 'available' },
    { table_id: 2, name: 'T2', seating_capacity: 4, status: 'available' },
    { table_id: 3, name: 'T3', seating_capacity: 4, status: 'unavailable' },
  ];
  const reservations = [
    { table_id: 1, start_time: t('18:00'), end_time: t('19:00') },
  ];
  const byId = (rows: any[], id: number) => rows.find((r) => r.table_id === id);

  it('marks a table taken when the requested range overlaps a booking', async () => {
    const rows = await build(tables, reservations).availability('2027-01-01', '18:30', '19:30');
    expect(byId(rows, 1).available).toBe(false);
    expect(byId(rows, 2).available).toBe(true);
  });

  it('catches a booking that starts inside the range even if start differs', async () => {
    const rows = await build(tables, reservations).availability('2027-01-01', '17:00', '18:30');
    expect(byId(rows, 1).available).toBe(false);
  });

  it('keeps a table free for back-to-back requests', async () => {
    const rows = await build(tables, reservations).availability('2027-01-01', '19:00', '20:00');
    expect(byId(rows, 1).available).toBe(true);
  });

  it('never offers unavailable tables and exposes only ranges', async () => {
    const rows = await build(tables, reservations).availability('2027-01-01', '12:00', '13:00');
    expect(byId(rows, 3).available).toBe(false);
    expect(byId(rows, 1).booked_ranges).toEqual([{ start: '18:00', end: '19:00' }]);
  });

  it('rejects an end time that is not after the start', async () => {
    await expect(
      build(tables, reservations).availability('2027-01-01', '19:00', '19:00'),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});

describe('TablesService.availability states', () => {
  const tables = [
    { table_id: 1, name: 'T1', seating_capacity: 2, min_capacity: 1, status: 'available', pos_x: -9, pos_z: 0 },
    { table_id: 2, name: 'T2', seating_capacity: 4, min_capacity: 3, status: 'available' },
    { table_id: 3, name: 'T3', seating_capacity: 4, min_capacity: 1, status: 'unavailable' },
    { table_id: 4, name: 'T4', seating_capacity: 4, min_capacity: 1, status: 'available' },
    { table_id: 5, name: 'T5', seating_capacity: 4, min_capacity: 1, status: 'available' },
  ];
  const reservations = [
    { table_id: 1, status: 'confirmed', start_time: t('18:00'), end_time: t('19:00') },
    { table_id: 4, status: 'seated', start_time: t('18:00'), end_time: t('19:00') },
  ];
  const stateOf = (rows: any[], id: number) => rows.find((r) => r.table_id === id).state;

  it('reports available, reserved, occupied and unavailable', async () => {
    const rows = await build(tables, reservations).availability('2027-01-01', '18:00', '19:00');
    expect(stateOf(rows, 5)).toBe('available');
    expect(stateOf(rows, 1)).toBe('reserved');
    expect(stateOf(rows, 4)).toBe('occupied');
    expect(stateOf(rows, 3)).toBe('unavailable');
  });

  it('flags a table too small for the party, even if it is booked', async () => {
    const rows = await build(tables, reservations).availability('2027-01-01', '18:00', '19:00', 3);
    expect(stateOf(rows, 1)).toBe('too_small'); // seats 2, party of 3
    expect(stateOf(rows, 5)).toBe('available');
  });

  it('flags a table whose minimum is above the party size', async () => {
    const rows = await build(tables, reservations).availability('2027-01-01', '12:00', '13:00', 2);
    expect(stateOf(rows, 2)).toBe('too_small'); // min 3, party of 2
  });

  it('keeps out-of-service tables unavailable regardless of party size', async () => {
    const rows = await build(tables, reservations).availability('2027-01-01', '12:00', '13:00', 5);
    expect(stateOf(rows, 3)).toBe('unavailable');
  });

  it('ignores party size when it is not sent', async () => {
    const rows = await build(tables, reservations).availability('2027-01-01', '12:00', '13:00');
    expect(stateOf(rows, 2)).toBe('available');
  });

  it('includes the layout fields for the 3D scene', async () => {
    const rows = await build(tables, reservations).availability('2027-01-01', '12:00', '13:00');
    expect(rows.find((r: any) => r.table_id === 1)).toMatchObject({ pos_x: -9, pos_z: 0 });
  });
});