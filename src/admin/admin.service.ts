import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  AdminRole,
  ItemCategory,
  ItemStatus,
  Prisma,
  ReservationStatus,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';

const RESTAURANT_UTC_OFFSET_HOURS = 3;
export const LAYOUT_ROLES: AdminRole[] = [AdminRole.owner, AdminRole.admin];

export const toJson = (value: unknown) =>
  JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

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
        where: { guestPhone: { not: null } },
      }),
      this.prisma.item.count({
        where: { category: ItemCategory.SEATING, retiredAt: null },
      }),
      this.prisma.item.count({
        where: {
          category: ItemCategory.SEATING,
          status: ItemStatus.AVAILABLE,
          retiredAt: null,
        },
      }),
      this.prisma.item.count({
        where: {
          category: ItemCategory.SEATING,
          status: ItemStatus.UNAVAILABLE,
          retiredAt: null,
        },
      }),
      this.prisma.bookingGroup.count(),
      this.prisma.admin.count(),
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

  getItems() {
    return this.prisma.item.findMany({
      where: { retiredAt: null },
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
      include: { children: true, _count: { select: { bookingItems: true } } },
    });
  }

  getReservations() {
    return this.prisma.bookingGroup.findMany({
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
    const existing = await this.prisma.bookingGroup.findUnique({
      where: { id },
      select: { id: true, status: true },
    });
    if (!existing) throw new NotFoundException('Booking group not found');

    return this.prisma.$transaction(async (tx) => {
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
    });
  }

  async getCustomers() {
    const bookings = await this.prisma.bookingGroup.findMany({
      where: { guestPhone: { not: null } },
      orderBy: { createdAt: 'desc' },
      select: {
        guestName: true,
        guestPhone: true,
        guestEmail: true,
        createdAt: true,
      },
    });
    const customers = new Map<string, (typeof bookings)[number]>();
    for (const booking of bookings) {
      const key = booking.guestPhone!;
      if (!customers.has(key)) customers.set(key, booking);
    }
    return [...customers.values()];
  }
}
