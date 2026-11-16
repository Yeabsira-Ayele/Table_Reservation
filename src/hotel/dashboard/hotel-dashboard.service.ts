import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import {
  HotelReservationStatus,
  HotelRoomStatus,
  Prisma,
} from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';

const FALLBACK_HOTEL_TIME_ZONE = 'UTC';
const HOTEL_TIME_ZONE_SETTING_KEY = 'hotelTimezone';
const TOP_ROOM_TYPES_LIMIT = 5;
const TOP_ROOM_TYPES_DAYS = 90;

type TrendRow = { date: string; count: number };
type TopRoomTypeRow = { roomTypeId: string; name: string; count: number };

@Injectable()
export class HotelDashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getDashboard(adminId: number, days = 30) {
    await this.assertActiveAdmin(adminId);
    if (!Number.isInteger(days) || days < 1 || days > 365) {
      throw new BadRequestException('days must be an integer between 1 and 365');
    }

    const now = new Date();
    const timeZone = await this.getHotelTimeZone();
    const today = this.dateInTimeZone(now, timeZone);
    const tomorrow = this.addDays(today, 1);
    const trendStart = this.addDays(today, 1 - days);
    const topTypesStart = this.addDays(today, 1 - TOP_ROOM_TYPES_DAYS);
    const todayDate = new Date(`${today}T00:00:00.000Z`);

    const occupiedReservationWhere: Prisma.HotelReservationWhereInput = {
      status: HotelReservationStatus.checked_in,
      checkInDate: { lte: todayDate },
      checkOutDate: { gt: todayDate },
    };

    const [
      totalRooms,
      availableRooms,
      occupiedRooms,
      maintenanceRooms,
      todaysCheckIns,
      todaysCheckOuts,
      totalReservations,
      reservationStatusRows,
      trendRows,
      topRoomTypes,
    ] = await Promise.all([
      this.prisma.hotelRoom.count(),
      this.prisma.hotelRoom.count({
        where: {
          status: HotelRoomStatus.AVAILABLE,
          reservations: { none: { reservation: { is: occupiedReservationWhere } } },
        },
      }),
      this.prisma.hotelRoom.count({
        where: {
          reservations: { some: { reservation: { is: occupiedReservationWhere } } },
        },
      }),
      this.prisma.hotelRoom.count({
        where: { status: HotelRoomStatus.MAINTENANCE },
      }),
      this.prisma.hotelReservation.count({
        where: {
          checkInDate: todayDate,
          status: HotelReservationStatus.confirmed,
        },
      }),
      this.prisma.hotelReservation.count({
        where: {
          checkOutDate: todayDate,
          status: HotelReservationStatus.checked_in,
        },
      }),
      this.prisma.hotelReservation.count(),
      this.prisma.hotelReservation.groupBy({
        by: ['status'],
        _count: { _all: true },
      }),
      this.prisma.$queryRaw<TrendRow[]>`
        SELECT
          TO_CHAR((reservation.created_at AT TIME ZONE ${timeZone})::date, 'YYYY-MM-DD') AS date,
          COUNT(*)::int AS count
        FROM hotel_reservations AS reservation
        WHERE (reservation.created_at AT TIME ZONE ${timeZone}) >= ${trendStart}::timestamp
          AND (reservation.created_at AT TIME ZONE ${timeZone}) < ${tomorrow}::timestamp
        GROUP BY (reservation.created_at AT TIME ZONE ${timeZone})::date
        ORDER BY (reservation.created_at AT TIME ZONE ${timeZone})::date
      `,
      this.prisma.$queryRaw<TopRoomTypeRow[]>`
        SELECT
          room_type.id AS "roomTypeId",
          room_type.name AS name,
          COUNT(DISTINCT reservation.id)::int AS count
        FROM room_types AS room_type
        INNER JOIN hotel_rooms AS room ON room.room_type_id = room_type.id
        INNER JOIN reservation_rooms AS reservation_room ON reservation_room.room_id = room.id
        INNER JOIN hotel_reservations AS reservation
          ON reservation.id = reservation_room.reservation_id
        WHERE (reservation.created_at AT TIME ZONE ${timeZone}) >= ${topTypesStart}::timestamp
          AND (reservation.created_at AT TIME ZONE ${timeZone}) < ${tomorrow}::timestamp
        GROUP BY room_type.id, room_type.name
        ORDER BY count DESC, room_type.name ASC
        LIMIT ${TOP_ROOM_TYPES_LIMIT}
      `,
    ]);

    const reservationCounts = new Map(
      reservationStatusRows.map((row) => [row.status, row._count._all]),
    );
    const trendByDate = new Map(trendRows.map((row) => [row.date, row.count]));
    const trend = Array.from({ length: days }, (_, index) => {
      const date = this.addDays(trendStart, index);
      return { date, count: trendByDate.get(date) ?? 0 };
    });

    return {
      totalRooms,
      availableRooms,
      occupiedRooms,
      maintenanceRooms,
      todaysCheckIns,
      todaysCheckOuts,
      totalReservations,
      pendingReservations:
        reservationCounts.get(HotelReservationStatus.pending) ?? 0,
      cancelledReservations:
        reservationCounts.get(HotelReservationStatus.cancelled) ?? 0,
      topRoomTypes,
      trend,
    };
  }

  private async assertActiveAdmin(adminId: number) {
    if (!Number.isInteger(adminId)) {
      throw new BadRequestException('Authenticated admin id must be an integer');
    }
    const admin = await this.prisma.admin.findUnique({
      where: { admin_id: adminId },
      select: { is_active: true },
    });
    if (!admin?.is_active) {
      throw new ForbiddenException('This admin account is not active');
    }
  }

  private async getHotelTimeZone(): Promise<string> {
    const setting = await this.prisma.setting.findUnique({
      where: { key: HOTEL_TIME_ZONE_SETTING_KEY },
      select: { value: true },
    });
    if (!setting) return FALLBACK_HOTEL_TIME_ZONE;
    if (typeof setting.value !== 'string' || !setting.value.trim()) {
      throw new InternalServerErrorException(
        `Setting ${HOTEL_TIME_ZONE_SETTING_KEY} must be a valid IANA timezone`,
      );
    }

    const timeZone = setting.value.trim();
    try {
      new Intl.DateTimeFormat('en-US', { timeZone }).format();
    } catch {
      throw new InternalServerErrorException(
        `Setting ${HOTEL_TIME_ZONE_SETTING_KEY} must be a valid IANA timezone`,
      );
    }
    return timeZone;
  }

  private dateInTimeZone(date: Date, timeZone: string): string {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(date);
    const values = new Map(parts.map(({ type, value }) => [type, value]));
    return `${values.get('year')}-${values.get('month')}-${values.get('day')}`;
  }

  private addDays(date: string, days: number): string {
    const value = new Date(`${date}T00:00:00.000Z`);
    value.setUTCDate(value.getUTCDate() + days);
    return value.toISOString().slice(0, 10);
  }
}
