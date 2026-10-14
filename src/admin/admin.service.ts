
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  // Dashboard summary
  async getDashboard() {
    const [
      totalCustomers,
      totalTables,
      availableTables,
      unavailableTables,
      totalReservations,
      totalAdmins,
    ] = await Promise.all([
      this.prisma.customer.count(),
      this.prisma.table.count(),
      this.prisma.table.count({
        where: { status: 'available' },
      }),
      this.prisma.table.count({
        where: { status: 'unavailable' },
      }),
      this.prisma.reservation.count(),
      this.prisma.admin.count(),
    ]);

    return {
      message: 'Dashboard retrieved successfully',
      data: {
        totalCustomers,
        totalTables,
        availableTables,
        unavailableTables,
        totalReservations,
        totalAdmins,
      },
    };
  }

  // View all restaurant tables
  async getTables() {
    return this.prisma.table.findMany({
      orderBy: { table_id: 'asc' },
      include: {
        _count: {
          select: { reservations: true },
        },
      },
    });
  }

  // View reservations with the customer and table details
  async getReservations() {
    return this.prisma.reservation.findMany({
      orderBy: [
        { reservation_date: 'desc' },
        { reservation_time: 'desc' },
      ],
      include: {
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
          },
        },
      },
    });
  }

  // View registered customers
  async getCustomers() {
    return this.prisma.customer.findMany({
      orderBy: { customer_id: 'desc' },
      include: {
        _count: {
          select: { reservations: true },
        },
      },
    });
  }
}
