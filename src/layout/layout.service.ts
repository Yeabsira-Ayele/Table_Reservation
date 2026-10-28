import { createHash } from 'node:crypto';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { type AdminRole, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { LAYOUT_ROLES, toJson } from '../admin/admin.service.js';
import { LIVE_RESERVATION_STATUSES } from '../reservations/reservation-status.js';
import { PublishLayoutDto, SaveDraftDto, type LayoutTableDto } from './dto/layout.dto.js';
import {
  newTableProblem,
  validateLayout,
  type LayoutProblem,
  type RuleTable,
} from './layout-rules.js';

const RESTAURANT_UTC_OFFSET_HOURS = 3; // Africa/Addis_Ababa (same as AdminService)

// A SETTINGS row whose only job is to be updated first by every publish, so two
// admins publishing at the same moment run one after the other (row lock).
const PUBLISH_LOCK_KEY = 'layout_lock';

export const VERSION_CONFLICT_MESSAGE =
  'The layout was changed by someone else. Reload and re-apply your changes.';

// The live layout columns plus the switches a layout save must never change.
const layoutSelect = {
  table_id: true,
  name: true,
  category: true,
  shape: true,
  seating_capacity: true,
  min_capacity: true,
  width: true,
  depth: true,
  radius: true,
  pos_x: true,
  pos_z: true,
  rotation: true,
  status: true,
  zone_id: true,
  retired_at: true,
} satisfies Prisma.TableSelect;

type LayoutRow = Prisma.TableGetPayload<{ select: typeof layoutSelect }>;

type Pose = { pos_x: number; pos_z: number; rotation: number };

/**
 * The version of the published layout: a short hash of every live table's id,
 * shape, size and position. It changes exactly when the layout changes, and
 * never when a table is switched on/off or a booking is made. Because it is
 * computed from the rows themselves, it cannot drift out of sync with them
 * (a counter could, if someone edited a table another way).
 */
export function layoutVersion(
  rows: readonly Pick<
    LayoutRow,
    'table_id' | 'shape' | 'width' | 'depth' | 'radius' | 'pos_x' | 'pos_z' | 'rotation'
  >[],
): string {
  const text = [...rows]
    .sort((a, b) => a.table_id - b.table_id)
    .map((r) =>
      [r.table_id, r.shape, r.width, r.depth, r.radius, r.pos_x, r.pos_z, r.rotation].join('|'),
    )
    .join('\n');
  return createHash('sha256').update(text).digest('hex').slice(0, 16);
}

const samePose = (a: Pose, b: Pose) =>
  Math.abs(a.pos_x - b.pos_x) < 1e-9 &&
  Math.abs(a.pos_z - b.pos_z) < 1e-9 &&
  a.rotation === b.rotation;

type Plan = {
  moves: { table_id: number; from: Pose; to: Pose }[];
  added: { key: string; dto: LayoutTableDto }[];
  removed: number[];
  final: RuleTable[];
  problems: LayoutProblem[];
};

@Injectable()
export class LayoutService {
  constructor(private readonly prisma: PrismaService) {}

  // ───────────────────────── Access ─────────────────────────

  private async assertCanEditLayout(adminId: number) {
    const admin = await this.prisma.admin.findUnique({
      where: { admin_id: adminId },
      select: { admin_id: true, role: true, is_active: true },
    });
    this.checkRole(admin);
  }

  private checkRole(admin: { role: AdminRole; is_active: boolean } | null) {
    if (!admin || !admin.is_active) {
      throw new ForbiddenException('This admin account is not active');
    }
    if (!LAYOUT_ROLES.includes(admin.role)) {
      throw new ForbiddenException('Only owners and admins can change the floor plan');
    }
  }

  private livePublished(client: { table: Prisma.TransactionClient['table'] } = this.prisma) {
    return client.table.findMany({
      where: { retired_at: null },
      orderBy: { table_id: 'asc' },
      select: layoutSelect,
    });
  }

  // ───────────────────────── Draft (server-stored, admin only) ─────────────────────────
  // These three methods only ever touch LAYOUT_DRAFT. They never write TABLES.

  async getDraft(adminId: number) {
    await this.assertCanEditLayout(adminId);
    const [draft, published] = await Promise.all([
      this.prisma.layoutDraft.findUnique({ where: { admin_id: adminId } }),
      this.livePublished(),
    ]);
    return {
      version: layoutVersion(published),
      draft: draft
        ? {
            base_version: draft.base_version,
            data: draft.data,
            updated_at: draft.updated_at,
          }
        : null,
    };
  }

  async saveDraft(adminId: number, dto: SaveDraftDto) {
    await this.assertCanEditLayout(adminId);
    const data = toJson({ tables: dto.tables, removed: dto.removed });
    const draft = await this.prisma.layoutDraft.upsert({
      where: { admin_id: adminId },
      create: { admin_id: adminId, base_version: dto.base_version, data },
      update: { base_version: dto.base_version, data },
    });
    return { base_version: draft.base_version, updated_at: draft.updated_at };
  }

  async deleteDraft(adminId: number) {
    await this.assertCanEditLayout(adminId);
    const { count } = await this.prisma.layoutDraft.deleteMany({
      where: { admin_id: adminId },
    });
    return { deleted: count > 0 };
  }

  // ───────────────────────── Publish ─────────────────────────

  async publish(adminId: number, dto: PublishLayoutDto) {
    // Independent reads together: the database is remote.
    const [admin, published] = await Promise.all([
      this.prisma.admin.findUnique({
        where: { admin_id: adminId },
        select: { admin_id: true, role: true, is_active: true },
      }),
      this.livePublished(),
    ]);
    this.checkRole(admin);

    // Early, cheap rejection. Checked again inside the transaction.
    const currentVersion = layoutVersion(published);
    if (dto.base_version !== currentVersion) {
      throw new ConflictException(VERSION_CONFLICT_MESSAGE);
    }

    const plan = this.buildPlan(dto, published);
    if (plan.problems.length > 0) {
      throw new BadRequestException({
        statusCode: 400,
        error: 'Bad Request',
        message: 'The layout has problems. Nothing was saved.',
        problems: plan.problems,
      });
    }

    if (plan.moves.length === 0 && plan.added.length === 0 && plan.removed.length === 0) {
      return { changed: false, version: currentVersion, tables: published };
    }

    try {
      return await this.prisma.$transaction(
        (tx) => this.applyPlan(tx, adminId, dto.base_version, plan),
        { maxWait: 10_000, timeout: 20_000 },
      );
    } catch (error) {
      // A booking landed on a table we were deleting, between our check and our write.
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2003'
      ) {
        throw new ConflictException(
          'A booking was just made on a table you are removing. Reload and try again.',
        );
      }
      throw error;
    }
  }

  /** Works out what a publish would change, and every reason it cannot. No writes. */
  private buildPlan(dto: PublishLayoutDto, published: readonly LayoutRow[]): Plan {
    const problems: LayoutProblem[] = [];
    const problem = (
      table_id: number | null,
      name: string,
      text: string,
      client_id: string | null = null,
    ) => problems.push({ table_id, client_id, name, problem: text });

    const byId = new Map(published.map((t) => [t.table_id, t]));

    const removed = new Set<number>();
    for (const id of dto.removed) {
      if (!byId.has(id)) {
        problem(id, `Table ${id}`, 'This table does not exist or was already removed');
      } else if (removed.has(id)) {
        problem(id, byId.get(id)!.name, 'This table is listed twice in "removed"');
      }
      removed.add(id);
    }

    // Existing tables: only position and rotation are applied. Name, shape,
    // size and seats sent for an existing table are ignored (not an error).
    const sent = new Map<number, LayoutTableDto>();
    const added: Plan['added'] = [];
    dto.tables.forEach((t, i) => {
      if (t.table_id == null) {
        added.push({ key: t.client_id ?? `new:${i}`, dto: t });
        return;
      }
      const row = byId.get(t.table_id);
      if (!row) {
        problem(t.table_id, t.name, 'This table does not exist or was already removed');
      } else if (removed.has(t.table_id)) {
        problem(t.table_id, row.name, 'This table is both kept and removed');
      } else if (sent.has(t.table_id)) {
        problem(t.table_id, row.name, 'This table is listed twice');
      } else {
        sent.set(t.table_id, t);
      }
    });

    // The layout as it would be after the save. Tables the request does not
    // mention stay exactly where they are.
    const final: RuleTable[] = [];
    const moves: Plan['moves'] = [];
    for (const row of published) {
      if (removed.has(row.table_id)) continue;
      const from: Pose = { pos_x: row.pos_x, pos_z: row.pos_z, rotation: row.rotation };
      const next = sent.get(row.table_id);
      const to: Pose = next
        ? { pos_x: next.pos_x, pos_z: next.pos_z, rotation: next.rotation }
        : from;
      if (next && !samePose(from, to)) moves.push({ table_id: row.table_id, from, to });
      final.push({
        key: row.table_id,
        name: row.name,
        shape: row.shape,
        width: row.width,
        depth: row.depth,
        radius: row.radius,
        ...to,
      });
    }

    for (const { key, dto: t } of added) {
      const bad = newTableProblem(t);
      if (bad) problem(null, t.name, bad, key);
      final.push({
        key,
        name: t.name.trim(),
        shape: t.shape,
        width: t.shape === 'rect' ? (t.width ?? null) : null,
        depth: t.shape === 'rect' ? (t.depth ?? null) : null,
        radius: t.shape === 'round' ? (t.radius ?? null) : null,
        pos_x: t.pos_x,
        pos_z: t.pos_z,
        rotation: t.rotation,
      });
    }

    // Placement rules for the whole result (the server is the authority).
    for (const p of validateLayout(final)) problems.push(p);

    return { moves, added, removed: [...removed], final, problems };
  }

  /** All the writes of a publish. Runs inside ONE transaction: all or nothing. */
  private async applyPlan(
    tx: Prisma.TransactionClient,
    adminId: number,
    baseVersion: string,
    plan: Plan,
  ) {
    // 1. Take the publish lock: a second publisher waits here until we commit.
    await tx.setting.upsert({
      where: { key: PUBLISH_LOCK_KEY },
      create: { key: PUBLISH_LOCK_KEY, value: new Date().toISOString() },
      update: { value: new Date().toISOString() },
    });

    // 2. Re-read, now that nobody else can publish. (Independent reads: together.)
    const [published, history] = await Promise.all([
      this.livePublished(tx),
      plan.removed.length
        ? tx.reservation.findMany({
            where: { table_id: { in: plan.removed } },
            select: {
              table_id: true,
              reservation_date: true,
              start_time: true,
              end_time: true,
              status: true,
              customer: { select: { first_name: true, last_name: true } },
              table: { select: { name: true } },
            },
            orderBy: [{ reservation_date: 'asc' }, { start_time: 'asc' }],
          })
        : Promise.resolve([]),
    ]);

    if (layoutVersion(published) !== baseVersion) {
      throw new ConflictException(VERSION_CONFLICT_MESSAGE);
    }

    // 3. Removed tables with upcoming live bookings block the whole publish.
    const today = new Date(Date.now() + RESTAURANT_UTC_OFFSET_HOURS * 3_600_000)
      .toISOString()
      .slice(0, 10);
    const upcoming = history.filter(
      (r) =>
        LIVE_RESERVATION_STATUSES.includes(r.status) &&
        r.reservation_date.toISOString().slice(0, 10) >= today,
    );
    if (upcoming.length > 0) {
      throw new ConflictException({
        statusCode: 409,
        error: 'Conflict',
        message:
          'Some tables you removed still have upcoming bookings. Cancel or move those bookings first. Nothing was saved.',
        bookings: upcoming.map((r) => ({
          table_id: r.table_id,
          table_name: r.table.name,
          date: r.reservation_date.toISOString().slice(0, 10),
          start_time: r.start_time.toISOString().slice(11, 16),
          end_time: r.end_time.toISOString().slice(11, 16),
          guest: `${r.customer.first_name} ${r.customer.last_name}`,
          status: r.status,
        })),
      });
    }

    // Removed tables that have any booking history are retired; the rest are deleted.
    const withHistory = new Set(history.map((r) => r.table_id));
    const toRetire = plan.removed.filter((id) => withHistory.has(id));
    const toDelete = plan.removed.filter((id) => !withHistory.has(id));

    // 4. Writes. Existing tables: position + rotation only. New tables: schema
    // defaults for status / zone / min_capacity. Nothing here reads or writes
    // status, zone_id, min_capacity or seating_capacity of an existing table,
    // and nothing touches reservations.
    for (const m of plan.moves) {
      await tx.table.update({
        where: { table_id: m.table_id },
        data: { pos_x: m.to.pos_x, pos_z: m.to.pos_z, rotation: m.to.rotation },
      });
    }

    const addedIds: number[] = [];
    for (const { dto: t } of plan.added) {
      const row = await tx.table.create({
        data: {
          name: t.name.trim(),
          category: t.category,
          shape: t.shape,
          seating_capacity: t.seating_capacity,
          width: t.shape === 'rect' ? (t.width ?? null) : null,
          depth: t.shape === 'rect' ? (t.depth ?? null) : null,
          radius: t.shape === 'round' ? (t.radius ?? null) : null,
          pos_x: t.pos_x,
          pos_z: t.pos_z,
          rotation: t.rotation,
        },
        select: { table_id: true },
      });
      addedIds.push(row.table_id);
    }

    if (toRetire.length > 0) {
      await tx.table.updateMany({
        where: { table_id: { in: toRetire } },
        data: { retired_at: new Date() },
      });
    }
    if (toDelete.length > 0) {
      await tx.table.deleteMany({ where: { table_id: { in: toDelete } } });
    }

    // 5. The result, and its new version.
    const tables = await this.livePublished(tx);
    const version = layoutVersion(tables);

    // 6. One audit row.
    await tx.auditLog.create({
      data: {
        admin_id: adminId,
        action: 'layout.publish',
        entity: 'layout',
        diff: toJson({
          base_version: baseVersion,
          version,
          counts: {
            added: addedIds.length,
            moved: plan.moves.length,
            retired: toRetire.length,
            deleted: toDelete.length,
          },
          added: addedIds,
          moved: plan.moves,
          retired: toRetire,
          deleted: toDelete,
        }),
      },
    });

    return {
      changed: true,
      version,
      tables,
      summary: {
        added: addedIds,
        moved: plan.moves.map((m) => m.table_id),
        retired: toRetire,
        deleted: toDelete,
      },
    };
  }
}
