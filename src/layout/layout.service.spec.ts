import {
  BadRequestException, ConflictException, ForbiddenException,
} from '@nestjs/common';
import { LayoutService, layoutVersion, VERSION_CONFLICT_MESSAGE } from './layout.service.js';
import { ORIGINAL_TABLES } from './original-tables.js';

type Row = Record<string, any>;

// ───────────────────────── An in-memory fake of the database ─────────────────────────
// Understands just enough Prisma for LayoutService, records every write, and
// really rolls back when a transaction throws, so "nothing is written" is proven.

function makeDb(opts: { role?: string; failCreateAt?: number } = {}) {
  const state = {
    tables: ORIGINAL_TABLES.map((t, i) => ({
      table_id: t.key as number,
      name: t.name,
      category: 'for_4',
      shape: t.shape,
      seating_capacity: t.shape === 'round' ? 6 : (t.width ?? 1) < 1 ? 2 : 4,
      min_capacity: 1,
      width: t.width,
      depth: t.depth,
      radius: t.radius,
      pos_x: t.pos_x,
      pos_z: t.pos_z,
      rotation: t.rotation,
      status: i === 2 ? 'unavailable' : 'available', // table 3 is switched off
      zone_id: i === 2 ? 3 : 1,
      retired_at: null as Date | null,
    })) as Row[],
    reservations: [] as Row[],
    settings: [] as Row[],
    audit: [] as Row[],
    drafts: [] as Row[],
  };
  const writes = { reservation: [] as string[], tableUpdates: [] as Row[], tableCreates: [] as Row[] };
  let nextId = 24;
  let createCount = 0;

  const byId = (id: number) => state.tables.find((t) => t.table_id === id)!;

  const table = {
    findMany: async (args: Row = {}) =>
      state.tables
        .filter((t) => (args.where?.retired_at === null ? t.retired_at === null : true))
        .sort((a, b) => a.table_id - b.table_id)
        .map((t) => ({ ...t })),
    update: async ({ where, data }: Row) => {
      writes.tableUpdates.push({ ...data });
      Object.assign(byId(where.table_id), data);
      return { ...byId(where.table_id) };
    },
    create: async ({ data }: Row) => {
      createCount += 1;
      if (opts.failCreateAt === createCount) throw new Error('boom: database failed');
      writes.tableCreates.push({ ...data });
      const row = {
        status: 'available', zone_id: null, min_capacity: 1, retired_at: null,
        ...data, table_id: nextId++,
      };
      state.tables.push(row);
      return { table_id: row.table_id };
    },
    updateMany: async ({ where, data }: Row) => {
      writes.tableUpdates.push({ ...data });
      const ids: number[] = where.table_id.in;
      ids.forEach((id) => Object.assign(byId(id), data));
      return { count: ids.length };
    },
    deleteMany: async ({ where }: Row) => {
      const ids: number[] = where.table_id.in;
      state.tables = state.tables.filter((t) => !ids.includes(t.table_id));
      return { count: ids.length };
    },
  };

  // Any write to reservations is recorded (and fails the safety tests).
  const writeSpy = (name: string) => async () => {
    writes.reservation.push(name);
    return {};
  };
  const reservation = {
    findMany: async ({ where }: Row) =>
      state.reservations
        .filter((r) => where.table_id.in.includes(r.table_id))
        .map((r) => ({ ...r, table: { name: byId(r.table_id)?.name ?? '?' } })),
    create: writeSpy('create'),
    createMany: writeSpy('createMany'),
    update: writeSpy('update'),
    updateMany: writeSpy('updateMany'),
    upsert: writeSpy('upsert'),
    delete: writeSpy('delete'),
    deleteMany: writeSpy('deleteMany'),
  };

  const setting = {
    upsert: async ({ where, create, update }: Row) => {
      const row = state.settings.find((s) => s.key === where.key);
      if (row) Object.assign(row, update);
      else state.settings.push({ ...create });
      return {};
    },
  };
  const auditLog = {
    create: async ({ data }: Row) => {
      state.audit.push(JSON.parse(JSON.stringify(data)));
      return data;
    },
  };
  const layoutDraft = {
    findUnique: async ({ where }: Row) =>
      state.drafts.find((d) => d.admin_id === where.admin_id) ?? null,
    upsert: async ({ where, create, update }: Row) => {
      const row = state.drafts.find((d) => d.admin_id === where.admin_id);
      if (row) Object.assign(row, update, { updated_at: new Date() });
      else state.drafts.push({ ...create, updated_at: new Date() });
      return state.drafts.find((d) => d.admin_id === where.admin_id);
    },
    deleteMany: async ({ where }: Row) => {
      const before = state.drafts.length;
      state.drafts = state.drafts.filter((d) => d.admin_id !== where.admin_id);
      return { count: before - state.drafts.length };
    },
  };
  const admin = {
    findUnique: async () => ({ admin_id: 1, role: opts.role ?? 'owner', is_active: true }),
  };

  const prisma: any = {
    table, reservation, setting, auditLog, layoutDraft, admin,
    $transaction: async (fn: any, options?: any) => {
      prisma.lastTransactionOptions = options;
      const snapshot = structuredClone(state);
      try {
        return await fn({ table, reservation, setting, auditLog, layoutDraft });
      } catch (error) {
        Object.assign(state, snapshot); // roll back everything
        throw error;
      }
    },
  };

  return {
    state, writes, prisma,
    service: new LayoutService(prisma),
    version: () => layoutVersion(state.tables.filter((t) => t.retired_at === null) as any),
  };
}

// A table payload as the editor would send it (existing tables: layout fields only matter).
const sent = (id: number, db: ReturnType<typeof makeDb>, over: Row = {}) => {
  const t = db.state.tables.find((r) => r.table_id === id)!;
  return {
    table_id: id, name: t.name, category: t.category, shape: t.shape,
    seating_capacity: t.seating_capacity, width: t.width, depth: t.depth, radius: t.radius,
    pos_x: t.pos_x, pos_z: t.pos_z, rotation: t.rotation, ...over,
  };
};

// `any`: the DTO wants enum types, and these plain strings are what the editor sends as JSON.
const newTable = (over: Row = {}): any => ({
  table_id: null, client_id: 'n1', name: 'Table 24', category: 'for_2', shape: 'rect',
  seating_capacity: 2, width: 0.9, depth: 0.9, radius: null,
  pos_x: 0, pos_z: 3.2, rotation: 0, ...over,
});

const booking = (table_id: number, date: string, status = 'confirmed') => ({
  table_id,
  reservation_date: new Date(`${date}T00:00:00.000Z`),
  start_time: new Date('1970-01-01T18:00:00.000Z'),
  end_time: new Date('1970-01-01T19:30:00.000Z'),
  status,
  customer: { first_name: 'Abel', last_name: 'Kebede' },
});

const snapshotOf = (db: ReturnType<typeof makeDb>) => structuredClone(db.state);

// ───────────────────────── Publish ─────────────────────────

describe('LayoutService.publish: happy path', () => {
  it('moves, adds and removes in one save, and returns the new layout and version', async () => {
    const db = makeDb();
    const before = db.version();
    const result: any = await db.service.publish(1, {
      base_version: before,
      tables: [sent(1, db, { pos_z: -2.2 }), newTable()],
      removed: [12],
    });

    expect(result.changed).toBe(true);
    expect(result.summary).toEqual({ added: [24], moved: [1], retired: [], deleted: [12] });
    expect(result.version).not.toBe(before);
    expect(result.version).toBe(db.version());
    expect(db.state.tables.find((t) => t.table_id === 1)!.pos_z).toBe(-2.2);
    expect(db.state.tables.find((t) => t.table_id === 12)).toBeUndefined();
    expect(db.state.tables.find((t) => t.table_id === 24)).toMatchObject({
      name: 'Table 24', status: 'available', zone_id: null, min_capacity: 1,
    });
    expect(result.tables.map((t: Row) => t.table_id)).toContain(24);
  });

  it('runs in ONE transaction with the long timeouts the remote database needs', async () => {
    const db = makeDb();
    await db.service.publish(1, {
      base_version: db.version(), tables: [sent(1, db, { pos_z: -2.2 })], removed: [],
    });
    expect(db.prisma.lastTransactionOptions).toEqual({ maxWait: 10_000, timeout: 20_000 });
  });

  it('writes one audit row with counts and ids', async () => {
    const db = makeDb();
    await db.service.publish(1, {
      base_version: db.version(),
      tables: [sent(1, db, { pos_z: -2.2 }), newTable()],
      removed: [12],
    });
    expect(db.state.audit).toHaveLength(1);
    expect(db.state.audit[0]).toMatchObject({
      admin_id: 1, action: 'layout.publish', entity: 'layout',
      diff: {
        counts: { added: 1, moved: 1, retired: 0, deleted: 1 },
        added: [24], deleted: [12], retired: [],
      },
    });
    expect(db.state.audit[0].diff.moved[0].table_id).toBe(1);
  });

  it('a request that changes nothing writes nothing', async () => {
    const db = makeDb();
    const result: any = await db.service.publish(1, {
      base_version: db.version(), tables: [sent(1, db)], removed: [],
    });
    expect(result.changed).toBe(false);
    expect(db.state.audit).toHaveLength(0);
    expect(db.writes.tableUpdates).toHaveLength(0);
  });

  it('tables the request does not mention stay where they are', async () => {
    const db = makeDb();
    const before = structuredClone(db.state.tables.find((t) => t.table_id === 5));
    await db.service.publish(1, {
      base_version: db.version(), tables: [sent(1, db, { pos_z: -2.2 })], removed: [],
    });
    expect(db.state.tables.find((t) => t.table_id === 5)).toEqual(before);
  });
});

describe('LayoutService.publish: access and version', () => {
  it('only owners and admins may publish', async () => {
    const db = makeDb({ role: 'staff' });
    await expect(
      db.service.publish(1, { base_version: db.version(), tables: [], removed: [] }),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('answers 409 with a clear message when the layout changed, and writes nothing', async () => {
    const db = makeDb();
    const before = snapshotOf(db);
    const call = db.service.publish(1, {
      base_version: 'an-old-version', tables: [sent(1, db, { pos_z: -2.2 })], removed: [],
    });
    await expect(call).rejects.toBeInstanceOf(ConflictException);
    await expect(call).rejects.toThrow(VERSION_CONFLICT_MESSAGE);
    expect(db.state).toEqual(before);
  });

  it('catches a version change that happens during the save (checked again inside the transaction)', async () => {
    const db = makeDb();
    const base = db.version();
    const realFindMany = db.prisma.table.findMany;
    let calls = 0;
    // First read (before the transaction) matches; someone moves a table before the second read.
    db.prisma.table.findMany = async (args: Row) => {
      calls += 1;
      if (calls === 2) db.state.tables.find((t) => t.table_id === 9)!.pos_x += 0.1;
      return realFindMany(args);
    };
    await expect(
      db.service.publish(1, { base_version: base, tables: [sent(1, db, { pos_z: -2.2 })], removed: [] }),
    ).rejects.toBeInstanceOf(ConflictException);
    expect(db.state.tables.find((t) => t.table_id === 1)!.pos_z).toBe(-2.5); // ours was not applied
    expect(db.state.audit).toHaveLength(0);
  });
});

describe('LayoutService.publish: server-side validation', () => {
  it('answers 400 with a per-table list and writes nothing', async () => {
    const db = makeDb();
    const before = snapshotOf(db);
    let error: any;
    try {
      await db.service.publish(1, {
        base_version: db.version(),
        tables: [
          sent(1, db, { pos_x: -5, pos_z: -5 }), // on the coffee bar
          newTable({ client_id: 'bad', name: 'Wall table', pos_x: -9.95, pos_z: 0 }),
        ],
        removed: [],
      });
    } catch (e) {
      error = e;
    }
    expect(error).toBeInstanceOf(BadRequestException);
    const problems = error.getResponse().problems;
    expect(problems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ table_id: 1, problem: expect.stringMatching(/coffee bar/) }),
        expect.objectContaining({ table_id: null, client_id: 'bad', name: 'Wall table' }),
      ]),
    );
    expect(db.state).toEqual(before);
  });

  it('does not trust the client: overlap and bad rotation are caught on the server', async () => {
    const db = makeDb();
    const result = db.service.publish(1, {
      base_version: db.version(),
      tables: [sent(2, db, { pos_z: 2.8 + 0.1 }), sent(5, db, { rotation: 45.5 })],
      removed: [],
    });
    await expect(result).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects ids that do not exist, duplicates, and kept-and-removed tables', async () => {
    const db = makeDb();
    let error: any;
    try {
      await db.service.publish(1, {
        base_version: db.version(),
        tables: [sent(1, db, { pos_z: -2.2 }), sent(1, db, { pos_z: -2.1 }), sent(2, db), { ...sent(1, db), table_id: 999 }],
        removed: [2, 888],
      });
    } catch (e) {
      error = e;
    }
    const texts = error.getResponse().problems.map((p: Row) => p.problem).join(' | ');
    expect(texts).toMatch(/listed twice/);
    expect(texts).toMatch(/both kept and removed/);
    expect(texts).toMatch(/does not exist/);
  });

  it('new tables must use the standard size and category for their seats', async () => {
    const db = makeDb();
    await expect(
      db.service.publish(1, {
        base_version: db.version(), tables: [newTable({ width: 3, depth: 3 })], removed: [],
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
    await expect(
      db.service.publish(1, {
        base_version: db.version(), tables: [newTable({ category: 'group' })], removed: [],
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('ignores name, shape, size and seats sent for an existing table', async () => {
    const db = makeDb();
    const before = structuredClone(db.state.tables.find((t) => t.table_id === 1));
    await db.service.publish(1, {
      base_version: db.version(),
      tables: [sent(1, db, { name: 'Hacked', seating_capacity: 20, shape: 'round', width: 5, pos_z: -2.2 })],
      removed: [],
    });
    expect(db.state.tables.find((t) => t.table_id === 1)).toEqual({ ...before, pos_z: -2.2 });
  });
});

describe('LayoutService.publish: removing tables', () => {
  it('blocks the whole publish when a removed table has an upcoming live booking', async () => {
    const db = makeDb();
    db.state.reservations.push(booking(12, '2099-01-01', 'confirmed'));
    const before = snapshotOf(db);
    let error: any;
    try {
      await db.service.publish(1, {
        base_version: db.version(),
        tables: [sent(1, db, { pos_z: -2.2 }), newTable()],
        removed: [12],
      });
    } catch (e) {
      error = e;
    }
    expect(error).toBeInstanceOf(ConflictException);
    expect(error.getResponse().bookings).toEqual([
      expect.objectContaining({
        table_id: 12, table_name: 'T12', date: '2099-01-01',
        start_time: '18:00', end_time: '19:30', guest: 'Abel Kebede',
      }),
    ]);
    expect(db.state).toEqual(before); // table 1 not moved, table 24 not added
    expect(db.writes.reservation).toEqual([]); // and nothing cancelled for them
  });

  it.each(['pending', 'confirmed', 'seated'])('an upcoming %s booking blocks', async (status) => {
    const db = makeDb();
    db.state.reservations.push(booking(12, '2099-01-01', status));
    await expect(
      db.service.publish(1, { base_version: db.version(), tables: [], removed: [12] }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('retires (keeps the row) a table with only past or cancelled bookings', async () => {
    const db = makeDb();
    db.state.reservations.push(booking(12, '2020-01-01', 'completed'));
    db.state.reservations.push(booking(12, '2099-01-01', 'cancelled'));
    const result: any = await db.service.publish(1, {
      base_version: db.version(), tables: [], removed: [12],
    });
    const row = db.state.tables.find((t) => t.table_id === 12)!;
    expect(row).toBeDefined();
    expect(row.retired_at).toBeInstanceOf(Date);
    expect(result.summary).toMatchObject({ retired: [12], deleted: [] });
    expect(result.tables.map((t: Row) => t.table_id)).not.toContain(12);
    expect(db.state.reservations).toHaveLength(2); // history kept
  });

  it('hard-deletes a table that never had a booking', async () => {
    const db = makeDb();
    const result: any = await db.service.publish(1, {
      base_version: db.version(), tables: [], removed: [12],
    });
    expect(db.state.tables.find((t) => t.table_id === 12)).toBeUndefined();
    expect(result.summary).toMatchObject({ retired: [], deleted: [12] });
  });

  it('a retired table no longer counts toward the layout version or name uniqueness', async () => {
    const db = makeDb();
    db.state.reservations.push(booking(12, '2020-01-01', 'completed'));
    await db.service.publish(1, { base_version: db.version(), tables: [], removed: [12] });
    // "T12" can now be used again for a new table.
    await expect(
      db.service.publish(1, {
        base_version: db.version(), tables: [newTable({ name: 'T12' })], removed: [],
      }),
    ).resolves.toMatchObject({ changed: true });
  });
});

describe('LayoutService.publish: what a layout save must never touch', () => {
  it('leaves status, zone, min_capacity and seats of existing tables alone', async () => {
    const db = makeDb();
    const t3 = structuredClone(db.state.tables.find((t) => t.table_id === 3))!;
    expect(t3.status).toBe('unavailable');
    await db.service.publish(1, {
      base_version: db.version(),
      tables: [sent(3, db, { pos_z: 2.9 }), sent(1, db, { pos_z: -2.2 })],
      removed: [],
    });
    expect(db.state.tables.find((t) => t.table_id === 3)).toEqual({ ...t3, pos_z: 2.9 });
    // The only columns ever written to existing tables:
    for (const data of db.writes.tableUpdates) {
      expect(Object.keys(data).sort()).toEqual(['pos_x', 'pos_z', 'rotation']);
    }
  });

  it('creates new tables with schema defaults only (no status / zone / min_capacity written)', async () => {
    const db = makeDb();
    await db.service.publish(1, { base_version: db.version(), tables: [newTable()], removed: [] });
    const keys = Object.keys(db.writes.tableCreates[0]);
    for (const forbidden of ['status', 'zone_id', 'min_capacity']) {
      expect(keys).not.toContain(forbidden);
    }
  });

  it('never writes to reservations (create / update / delete, many or one)', async () => {
    const db = makeDb();
    db.state.reservations.push(booking(12, '2020-01-01', 'completed'));
    db.state.reservations.push(booking(5, '2099-01-01', 'confirmed'));
    const before = structuredClone(db.state.reservations);
    await db.service.publish(1, {
      base_version: db.version(),
      tables: [sent(1, db, { pos_z: -2.2 }), newTable()],
      removed: [12, 11],
    });
    expect(db.writes.reservation).toEqual([]);
    expect(db.state.reservations).toEqual(before);
  });

  it('a failure part-way through rolls EVERYTHING back (nothing partially saved)', async () => {
    const db = makeDb({ failCreateAt: 2 }); // the second new table fails after earlier writes
    db.state.reservations.push(booking(12, '2020-01-01', 'completed'));
    const before = snapshotOf(db);
    await expect(
      db.service.publish(1, {
        base_version: db.version(),
        tables: [
          sent(1, db, { pos_z: -2.2 }),
          newTable({ client_id: 'a', name: 'Table 24', pos_x: 0, pos_z: 3.2 }),
          newTable({ client_id: 'b', name: 'Table 25', pos_x: -4.3, pos_z: 3.6 }),
        ],
        removed: [12, 11],
      }),
    ).rejects.toThrow('boom');
    expect(db.writes.tableUpdates.length).toBeGreaterThan(0); // writes really had started...
    expect(db.state).toEqual(before); // ...and all of them were undone
    expect(db.state.audit).toHaveLength(0);
  });
});

// ───────────────────────── Version ─────────────────────────

describe('layoutVersion', () => {
  const rows = () => makeDb().state.tables as any[];

  it('does not change when a table is switched on or off or a zone changes', () => {
    const a = rows();
    const b = rows();
    b[0].status = 'unavailable';
    b[1].zone_id = 9;
    b[2].name = 'Renamed';
    expect(layoutVersion(a)).toBe(layoutVersion(b));
  });

  it('changes when a table moves, rotates or is added', () => {
    const a = rows();
    const moved = rows(); moved[0].pos_x += 0.1;
    const rotated = rows(); rotated[0].rotation = 15;
    const added = [...rows(), { ...rows()[0], table_id: 99 }];
    for (const other of [moved, rotated, added]) {
      expect(layoutVersion(other)).not.toBe(layoutVersion(a));
    }
  });

  it('does not depend on row order', () => {
    expect(layoutVersion([...rows()].reverse())).toBe(layoutVersion(rows()));
  });
});

// ───────────────────────── Draft ─────────────────────────

describe('LayoutService drafts', () => {
  const draftBody = (db: ReturnType<typeof makeDb>) => ({
    base_version: db.version(),
    // half-finished on purpose: a table on the coffee bar
    tables: [sent(1, db, { pos_x: -5, pos_z: -5 })] as any[],
    removed: [12],
  });

  it('saves a half-finished draft without validating it, and only writes LAYOUT_DRAFT', async () => {
    const db = makeDb();
    const tablesBefore = structuredClone(db.state.tables);
    await expect(db.service.saveDraft(1, draftBody(db))).resolves.toMatchObject({
      base_version: db.version(),
    });
    expect(db.state.drafts).toHaveLength(1);
    expect(db.state.tables).toEqual(tablesBefore); // live tables untouched
    expect(db.writes.tableUpdates).toEqual([]);
    expect(db.writes.tableCreates).toEqual([]);
    expect(db.state.audit).toHaveLength(0);
  });

  it('keeps one draft per admin (saving again replaces it)', async () => {
    const db = makeDb();
    await db.service.saveDraft(1, draftBody(db));
    await db.service.saveDraft(1, { ...draftBody(db), removed: [] });
    expect(db.state.drafts).toHaveLength(1);
    expect(db.state.drafts[0].data.removed).toEqual([]);
  });

  it('GET returns the draft (or null) together with the current published version', async () => {
    const db = makeDb();
    await expect(db.service.getDraft(1)).resolves.toEqual({ version: db.version(), draft: null });
    await db.service.saveDraft(1, draftBody(db));
    const got: any = await db.service.getDraft(1);
    expect(got.version).toBe(db.version());
    expect(got.draft.data.removed).toEqual([12]);
  });

  it('DELETE discards the draft and nothing else', async () => {
    const db = makeDb();
    await db.service.saveDraft(1, draftBody(db));
    const tablesBefore = structuredClone(db.state.tables);
    await expect(db.service.deleteDraft(1)).resolves.toEqual({ deleted: true });
    await expect(db.service.deleteDraft(1)).resolves.toEqual({ deleted: false });
    expect(db.state.drafts).toHaveLength(0);
    expect(db.state.tables).toEqual(tablesBefore);
  });

  it('staff cannot read or write drafts', async () => {
    const db = makeDb({ role: 'staff' });
    await expect(db.service.getDraft(1)).rejects.toBeInstanceOf(ForbiddenException);
    await expect(db.service.saveDraft(1, draftBody(db))).rejects.toBeInstanceOf(ForbiddenException);
    await expect(db.service.deleteDraft(1)).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('a saved draft changes nothing the public sees until publish', async () => {
    const db = makeDb();
    const versionBefore = db.version();
    await db.service.saveDraft(1, draftBody(db));
    expect(db.version()).toBe(versionBefore);
  });
});
