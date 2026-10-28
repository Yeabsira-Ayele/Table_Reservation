import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  AdminRole,
  AreaType,
  Prisma,
  ReservationStatus,
  TableShape,
  TableStatus,
  type Table,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateTableDto, UpdateTableDto } from './dto/table.dto.js';
import { CreateZoneDto, UpdateZoneDto } from './dto/zone.dto.js';

const RESTAURANT_UTC_OFFSET_HOURS = 3; // Africa/Addis_Ababa
const LIVE_STATUSES: ReservationStatus[] = [
  ReservationStatus.pending,
  ReservationStatus.confirmed,
  ReservationStatus.seated,
];
export const LAYOUT_ROLES: AdminRole[] = [AdminRole.owner, AdminRole.admin];
const OVERLAP_MESSAGE =
  'That table is already reserved for part of this time range';

const TABLE_FIELDS = [
  'name', 'category', 'shape', 'seating_capacity', 'min_capacity',
  'width', 'depth', 'radius', 'pos_x', 'pos_z', 'rotation', 'status', 'zone_id',
] as const;
type TableField = (typeof TABLE_FIELDS)[number];

export const toJson = (value: unknown) =>
  JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;

const pick = (row: Table, keys: readonly TableField[]) =>
  Object.fromEntries(keys.map((k) => [k, row[k]]));

const reservationInclude = {
  customer: {
    select: {
      customer_id: true,
      first_name: true,
      last_name: true,
      phone_number: true,
      email: true,
    },
  },
  table: {
    select: {
      table_id: true,
      name: true,
      seating_capacity: true,
      status: true,
      zone: { select: { name: true } },
    },
  },
} satisfies Prisma.ReservationInclude;

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  // ───────────────────────── Access checks ─────────────────────────

  private async getActiveAdmin(adminId: number) {
    const admin = await this.prisma.admin.findUnique({
      where: { admin_id: adminId },
      select: { admin_id: true, role: true, is_active: true },
    });
    if (!admin || !admin.is_active) {
      throw new ForbiddenException('This admin account is not active');
    }
    return admin;
  }

  private async assertCanEditLayout(adminId: number) {
    const admin = await this.getActiveAdmin(adminId);
    if (!LAYOUT_ROLES.includes(admin.role)) {
      throw new ForbiddenException(
        'Only owners and admins can change the floor plan',
      );
    }
  }

  // ───────────────────────── Dashboard ─────────────────────────

  async getDashboard() {
    const today = new Date(Date.now() + RESTAURANT_UTC_OFFSET_HOURS * 3_600_000)
      .toISOString()
      .slice(0, 10);
    const todayDate = new Date(`${today}T00:00:00.000Z`);

    const [
      totalCustomers,
      totalTables,
      availableTables,
      unavailableTables,
      totalReservations,
      totalAdmins,
      todayReservations,
      statusRows,
    ] = await Promise.all([
      this.prisma.customer.count(),
      this.prisma.table.count(),
      this.prisma.table.count({ where: { status: TableStatus.available } }),
      this.prisma.table.count({ where: { status: TableStatus.unavailable } }),
      this.prisma.reservation.count(),
      this.prisma.admin.count(),
      this.prisma.reservation.count({
        where: {
          reservation_date: todayDate,
          status: { in: LIVE_STATUSES },
        },
      }),
      this.prisma.reservation.groupBy({
        by: ['status'],
        _count: { _all: true },
      }),
    ]);

    const reservationsByStatus = Object.fromEntries(
      Object.values(ReservationStatus).map((s) => [s, 0]),
    ) as Record<ReservationStatus, number>;
    for (const row of statusRows) {
      reservationsByStatus[row.status] = row._count._all;
    }

    return {
      message: 'Dashboard retrieved successfully',
      data: {
        totalCustomers,
        totalTables,
        availableTables,
        unavailableTables,
        totalReservations,
        totalAdmins,
        todayReservations,
        reservationsByStatus,
      },
    };
  }

  // ───────────────────────── Tables ─────────────────────────

  // Admin view: every table (including unavailable) with zone and booking count.
  async getTables() {
    return this.prisma.table.findMany({
      orderBy: { table_id: 'asc' },
      include: {
        zone: { select: { zone_id: true, name: true, area_type: true } },
        _count: { select: { reservations: true } },
      },
    });
  }

  private checkTable(
    t: Pick<
      Table,
      'name' | 'shape' | 'width' | 'depth' | 'radius' | 'seating_capacity' | 'min_capacity'
    >,
  ) {
    if (!t.name.trim()) {
      throw new BadRequestException('Table name cannot be empty');
    }
    if (t.min_capacity > t.seating_capacity) {
      throw new BadRequestException(
        'min_capacity cannot be larger than seating_capacity',
      );
    }
    if (t.shape === TableShape.rect && !(t.width && t.depth)) {
      throw new BadRequestException('Rectangular tables need width and depth');
    }
    if (t.shape === TableShape.round && !t.radius) {
      throw new BadRequestException('Round tables need a radius');
    }
  }

  private async assertZoneExists(zoneId: number) {
    const zone = await this.prisma.zone.findUnique({
      where: { zone_id: zoneId },
      select: { zone_id: true },
    });
    if (!zone) throw new BadRequestException('Zone does not exist');
  }

  async createTable(adminId: number, dto: CreateTableDto) {
    await this.assertCanEditLayout(adminId);

    const shape = dto.shape ?? TableShape.rect;
    const data: Prisma.TableUncheckedCreateInput = {
      name: dto.name.trim(),
      category: dto.category,
      shape,
      seating_capacity: dto.seating_capacity,
      min_capacity: dto.min_capacity ?? 1,
      // only keep the geometry that belongs to the chosen shape
      width: shape === TableShape.rect ? (dto.width ?? null) : null,
      depth: shape === TableShape.rect ? (dto.depth ?? null) : null,
      radius: shape === TableShape.round ? (dto.radius ?? null) : null,
      pos_x: dto.pos_x,
      pos_z: dto.pos_z,
      rotation: dto.rotation ?? 0,
      status: dto.status ?? TableStatus.available,
      zone_id: dto.zone_id ?? null,
    };

    this.checkTable({
      name: data.name,
      shape,
      width: data.width ?? null,
      depth: data.depth ?? null,
      radius: data.radius ?? null,
      seating_capacity: data.seating_capacity,
      min_capacity: data.min_capacity ?? 1,
    });
    if (data.zone_id != null) await this.assertZoneExists(data.zone_id);

    return this.prisma.$transaction(async (tx) => {
      const table = await tx.table.create({ data });
      await tx.auditLog.create({
        data: {
          admin_id: adminId,
          action: 'table.create',
          entity: 'Table',
          entity_id: table.table_id,
          diff: toJson(data),
        },
      });
      return table;
    });
  }

  async updateTable(adminId: number, id: number, dto: UpdateTableDto) {
    await this.assertCanEditLayout(adminId);

    const existing = await this.prisma.table.findUnique({
      where: { table_id: id },
    });
    if (!existing) throw new NotFoundException('Table not found');

    // Apply only the fields that were sent.
    const patch: Partial<Table> = {};
    for (const key of TABLE_FIELDS) {
      const value = dto[key];
      if (value !== undefined) Object.assign(patch, { [key]: value });
    }
    if (typeof patch.name === 'string') patch.name = patch.name.trim();

    const merged: Table = { ...existing, ...patch };
    // Keep only the geometry that belongs to the final shape.
    if (merged.shape === TableShape.rect) {
      merged.radius = null;
    } else {
      merged.width = null;
      merged.depth = null;
    }

    this.checkTable(merged);

    const changed = TABLE_FIELDS.filter((k) => merged[k] !== existing[k]);
    if (changed.length === 0) return existing;

    if (changed.includes('zone_id') && merged.zone_id !== null) {
      await this.assertZoneExists(merged.zone_id);
    }

    const data = pick(merged, changed) as Prisma.TableUncheckedUpdateInput;

    return this.prisma.$transaction(async (tx) => {
      const table = await tx.table.update({ where: { table_id: id }, data });
      await tx.auditLog.create({
        data: {
          admin_id: adminId,
          action: 'table.update',
          entity: 'Table',
          entity_id: id,
          diff: toJson({
            before: pick(existing, changed),
            after: pick(merged, changed),
          }),
        },
      });
      return table;
    });
  }

  async deleteTable(adminId: number, id: number) {
    await this.assertCanEditLayout(adminId);

    const existing = await this.prisma.table.findUnique({
      where: { table_id: id },
    });
    if (!existing) throw new NotFoundException('Table not found');

    const reservationCount = await this.prisma.reservation.count({
      where: { table_id: id },
    });
    if (reservationCount > 0) {
      throw new BadRequestException(
        'Cannot delete a table with existing reservations. Mark it unavailable instead.',
      );
    }

    return this.prisma.$transaction(async (tx) => {
      const table = await tx.table.delete({ where: { table_id: id } });
      await tx.auditLog.create({
        data: {
          admin_id: adminId,
          action: 'table.delete',
          entity: 'Table',
          entity_id: id,
          diff: toJson({ before: existing }),
        },
      });
      return table;
    });
  }

  // ───────────────────────── Zones ─────────────────────────

  async getZones() {
    return this.prisma.zone.findMany({
      orderBy: [{ sort_order: 'asc' }, { name: 'asc' }],
      include: { _count: { select: { tables: true } } },
    });
  }

  private isUniqueViolation(error: unknown) {
    return (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    );
  }

  async createZone(adminId: number, dto: CreateZoneDto) {
    await this.assertCanEditLayout(adminId);

    const data = {
      name: dto.name.trim(),
      area_type: dto.area_type ?? AreaType.indoor,
      sort_order: dto.sort_order ?? 0,
    };
    if (!data.name) throw new BadRequestException('Zone name cannot be empty');

    try {
      return await this.prisma.$transaction(async (tx) => {
        const zone = await tx.zone.create({ data });
        await tx.auditLog.create({
          data: {
            admin_id: adminId,
            action: 'zone.create',
            entity: 'Zone',
            entity_id: zone.zone_id,
            diff: toJson(data),
          },
        });
        return zone;
      });
    } catch (error) {
      if (this.isUniqueViolation(error)) {
        throw new ConflictException('A zone with that name already exists');
      }
      throw error;
    }
  }

  async updateZone(adminId: number, id: number, dto: UpdateZoneDto) {
    await this.assertCanEditLayout(adminId);

    const existing = await this.prisma.zone.findUnique({
      where: { zone_id: id },
    });
    if (!existing) throw new NotFoundException('Zone not found');

    const data: Prisma.ZoneUpdateInput = {};
    if (dto.name !== undefined) {
      const name = dto.name.trim();
      if (!name) throw new BadRequestException('Zone name cannot be empty');
      data.name = name;
    }
    if (dto.area_type !== undefined) data.area_type = dto.area_type;
    if (dto.sort_order !== undefined) data.sort_order = dto.sort_order;
    if (Object.keys(data).length === 0) return existing;

    try {
      return await this.prisma.$transaction(async (tx) => {
        const zone = await tx.zone.update({ where: { zone_id: id }, data });
        await tx.auditLog.create({
          data: {
            admin_id: adminId,
            action: 'zone.update',
            entity: 'Zone',
            entity_id: id,
            diff: toJson({ before: existing, after: zone }),
          },
        });
        return zone;
      });
    } catch (error) {
      if (this.isUniqueViolation(error)) {
        throw new ConflictException('A zone with that name already exists');
      }
      throw error;
    }
  }

  // Tables in the deleted zone are kept and simply lose their zone (FK is SET NULL).
  async deleteZone(adminId: number, id: number) {
    await this.assertCanEditLayout(adminId);

    const existing = await this.prisma.zone.findUnique({
      where: { zone_id: id },
    });
    if (!existing) throw new NotFoundException('Zone not found');

    return this.prisma.$transaction(async (tx) => {
      const zone = await tx.zone.delete({ where: { zone_id: id } });
      await tx.auditLog.create({
        data: {
          admin_id: adminId,
          action: 'zone.delete',
          entity: 'Zone',
          entity_id: id,
          diff: toJson({ before: existing }),
        },
      });
      return zone;
    });
  }

  // ───────────────────────── Reservations ─────────────────────────

  // Reservations with customer and table details (now includes status, party_size, source).
  async getReservations() {
    return this.prisma.reservation.findMany({
      orderBy: [{ reservation_date: 'desc' }, { start_time: 'desc' }],
      include: reservationInclude,
    });
  }

  async updateReservationStatus(
    adminId: number,
    id: number,
    status: ReservationStatus,
  ) {
    await this.getActiveAdmin(adminId);

    const existing = await this.prisma.reservation.findUnique({
      where: { reservation_id: id },
      select: { reservation_id: true, status: true },
    });
    if (!existing) throw new NotFoundException('Reservation not found');

    try {
      return await this.prisma.$transaction(async (tx) => {
        const reservation = await tx.reservation.update({
          where: { reservation_id: id },
          data: { status },
          include: reservationInclude,
        });
        await tx.auditLog.create({
          data: {
            admin_id: adminId,
            action: 'reservation.status',
            entity: 'Reservation',
            entity_id: id,
            diff: toJson({ before: existing.status, after: status }),
          },
        });
        return reservation;
      });
    } catch (error) {
      // Re-activating a cancelled booking can clash with a newer one: the
      // database exclusion constraint rejects it (SQLSTATE 23P01).
      if (
        error instanceof Prisma.PrismaClientUnknownRequestError &&
        error.message.includes('reservations_no_overlap')
      ) {
        throw new ConflictException(OVERLAP_MESSAGE);
      }
      throw error;
    }
  }

  // ───────────────────────── Customers ─────────────────────────

  async getCustomers() {
    return this.prisma.customer.findMany({
      orderBy: { customer_id: 'desc' },
      include: { _count: { select: { reservations: true } } },
    });
  }
}