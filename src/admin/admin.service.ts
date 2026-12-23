import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  AdminRole,
  ItemStatus,
  Prisma,
  ReservationStatus,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { BOOKABLE_CATEGORIES } from '../catalog/bookable-categories.js';
import { AdminReservationsQueryDto } from './dto/admin-reservations-query.dto.js';

export const RESTAURANT_UTC_OFFSET_HOURS = 3;
export const LAYOUT_ROLES: AdminRole[] = [AdminRole.owner, AdminRole.admin];

export const toJson = (value: unknown) =>
  JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  private async getActiveAdmin(adminId: number) {
    if (!Number.isInteger(adminId)) {
      throw new BadRequestException('Authenticated admin id must be an integer');
    }
    const admin = await this.prisma.admin.findUnique({
      where: { admin_id: adminId },
      select: { admin_id: true, role: true, is_active: true },
    });
    if (!admin || !admin.is_active) {
      throw new ForbiddenException('This admin account is not active');
    }
    return admin;
  }

  async getDashboard() {
    const today = new Date(Date.now() + RESTAURANT_UTC_OFFSET_HOURS * 3_600_000)
      .toISOString()
      .slice(0, 10);
    const todayDate = new Date(`${today}T00:00:00.000Z`);
    const [
      totalCustomers,
      totalItems,
      availableItems,
      unavailableItems,
      totalBookings,
      totalAdmins,
      todayBookings,
      statusRows,
    ] = await Promise.all([
      this.prisma.bookingGroup.groupBy({
        by: ['guestPhone'],
      }),
      this.prisma.item.count({
        where: { category: { in: [...BOOKABLE_CATEGORIES] }, retiredAt: null },
      }),
      this.prisma.item.count({
        where: {
          category: { in: [...BOOKABLE_CATEGORIES] },
          status: ItemStatus.AVAILABLE,
          retiredAt: null,
        },
      }),
      this.prisma.item.count({
        where: {
          category: { in: [...BOOKABLE_CATEGORIES] },
          status: ItemStatus.UNAVAILABLE,
          retiredAt: null,
        },
      }),
      this.prisma.bookingGroup.count(),
      this.prisma.admin.count({
        where: {
          is_active: true,
          role: { in: [AdminRole.owner, AdminRole.admin, AdminRole.staff] },
        },
      }),
      this.prisma.bookingGroup.count({
        where: {
          date: todayDate,
          status: {
            in: [
              ReservationStatus.pending,
              ReservationStatus.confirmed,
              ReservationStatus.seated,
            ],
          },
        },
      }),
      this.prisma.bookingGroup.groupBy({
        by: ['status'],
        _count: { _all: true },
      }),
    ]);

    const bookingsByStatus = Object.fromEntries(
      Object.values(ReservationStatus).map((status) => [status, 0]),
    ) as Record<ReservationStatus, number>;
    for (const row of statusRows) bookingsByStatus[row.status] = row._count._all;

    return {
      message: 'Dashboard retrieved successfully',
      data: {
        totalCustomers: totalCustomers.length,
        totalItems,
        availableItems,
        unavailableItems,
        totalBookings,
        totalAdmins,
        todayBookings,
        bookingsByStatus,
      },
    };
  }

  async updateItemAvailability(adminId: number, id: string, status: ItemStatus) {
    const admin = await this.getActiveAdmin(adminId);
    if (!LAYOUT_ROLES.includes(admin.role)) {
      throw new ForbiddenException('Only owners and admins can change item availability');
    }
    return this.prisma.$transaction(async (tx) => {
      const item = await tx.item.findUnique({
        where: { id },
        select: { id: true, category: true, status: true, retiredAt: true },
      });
      if (!item || item.retiredAt) throw new NotFoundException('Item not found');
      if (!BOOKABLE_CATEGORIES.includes(item.category as (typeof BOOKABLE_CATEGORIES)[number])) {
        throw new BadRequestException('Only bookable seating items can change availability');
      }
      const updated = await tx.item.update({
        where: { id },
        data: { status },
      });
      await tx.auditLog.create({
        data: {
          admin_id: adminId,
          action: 'item.availability',
          entity: 'Item',
          entity_id: id,
          diff: toJson({ before: item.status, after: status }),
        },
      });
      return updated;
    });
  }

  getItems() {
    return this.prisma.item.findMany({
      where: { retiredAt: null },
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
      include: { children: true, _count: { select: { bookingItems: true } } },
    });
  }

  getReservations(query: AdminReservationsQueryDto) {
    return this.prisma.bookingGroup.findMany({
      where: {
        ...(query.date ? { date: new Date(`${query.date}T00:00:00.000Z`) } : {}),
        ...(query.status ? { status: query.status } : {}),
      },
      skip: query.skip,
      take: query.take,
      orderBy: [{ date: 'desc' }, { startTime: 'desc' }],
      include: {
        items: { include: { item: true } },
      },
    });
  }

  async updateReservationStatus(
    adminId: number,
    id: string,
    status: ReservationStatus,
  ) {
    await this.getActiveAdmin(adminId);
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.bookingGroup.findUnique({
        where: { id },
        select: { id: true, status: true },
      });
      if (!existing) throw new NotFoundException('Booking group not found');
      const allowedTransitions: Record<ReservationStatus, ReservationStatus[]> = {
        [ReservationStatus.pending]: [
          ReservationStatus.confirmed,
          ReservationStatus.cancelled,
        ],
        [ReservationStatus.confirmed]: [
          ReservationStatus.seated,
          ReservationStatus.cancelled,
          ReservationStatus.no_show,
        ],
        [ReservationStatus.seated]: [ReservationStatus.completed],
        [ReservationStatus.completed]: [],
        [ReservationStatus.cancelled]: [],
        [ReservationStatus.no_show]: [],
      };
      if (!allowedTransitions[existing.status].includes(status)) {
        throw new BadRequestException(
          `Cannot change reservation status from ${existing.status} to ${status}`,
        );
      }
      const booking = await tx.bookingGroup.update({
        where: { id },
        data: { status },
        include: { items: { include: { item: true } } },
      });
      await tx.auditLog.create({
        data: {
          admin_id: adminId,
          action: 'booking.status',
          entity: 'BookingGroup',
          entity_id: id,
          diff: toJson({ before: existing.status, after: status }),
        },
      });
      return booking;
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  }

  async getCustomers() {
    type LegacyCustomer = {
      phone: string;
      name: string;
      email: string | null;
      createdAt: Date;
      updatedAt: Date;
      bookingCount: number;
    };
    const [customers, legacyCustomers] = await Promise.all([
      this.prisma.customer.findMany({
        orderBy: { createdAt: 'desc' },
        include: { _count: { select: { bookings: true } } },
      }),
      this.prisma.$queryRaw<LegacyCustomer[]>(Prisma.sql`
        SELECT
          BTRIM("guest_phone") AS "phone",
          (ARRAY_AGG("guest_name" ORDER BY "created_at" DESC, "id" DESC))[1] AS "name",
          (ARRAY_AGG("guest_email" ORDER BY "created_at" DESC, "id" DESC))[1] AS "email",
          MIN("created_at") AS "createdAt",
          MAX("created_at") AS "updatedAt",
          COUNT(*)::int AS "bookingCount"
        FROM "booking_groups"
        WHERE "customer_id" IS NULL AND BTRIM("guest_phone") <> ''
        GROUP BY BTRIM("guest_phone")
        ORDER BY MIN("created_at") DESC
      `),
    ]);

    const legacyByPhone = new Map(
      legacyCustomers.map((customer) => [customer.phone, customer]),
    );
    const merged = customers.map((customer) => {
      const legacy = legacyByPhone.get(customer.phone.trim());
      if (!legacy) return customer;
      legacyByPhone.delete(customer.phone.trim());
      return {
        ...customer,
        _count: { bookings: customer._count.bookings + legacy.bookingCount },
      };
    });

    for (const customer of legacyByPhone.values()) {
      merged.push({
        id: `legacy:${customer.phone}`,
        name: customer.name,
        phone: customer.phone,
        email: customer.email,
        createdAt: customer.createdAt,
        updatedAt: customer.updatedAt,
        _count: { bookings: customer.bookingCount },
      });
    }

    return merged.sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
    );
  }
}
