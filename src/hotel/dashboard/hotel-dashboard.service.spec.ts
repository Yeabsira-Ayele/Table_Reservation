import { HotelReservationStatus, HotelRoomStatus } from '@prisma/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HotelDashboardService } from './hotel-dashboard.service.js';

describe('HotelDashboardService', () => {
  const prisma = {
    admin: { findUnique: vi.fn() },
    setting: { findUnique: vi.fn() },
    hotelRoom: { count: vi.fn() },
    hotelReservation: { count: vi.fn(), groupBy: vi.fn() },
    $queryRaw: vi.fn(),
  };
  let service: HotelDashboardService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new HotelDashboardService(prisma as never);
    prisma.admin.findUnique.mockResolvedValue({ is_active: true });
    prisma.setting.findUnique.mockResolvedValue(null);
    prisma.hotelRoom.count
      .mockResolvedValueOnce(12)
      .mockResolvedValueOnce(7)
      .mockResolvedValueOnce(3)
      .mockResolvedValueOnce(2);
    prisma.hotelReservation.count
      .mockResolvedValueOnce(4)
      .mockResolvedValueOnce(2)
      .mockResolvedValueOnce(40);
    prisma.hotelReservation.groupBy.mockResolvedValue([
      { status: HotelReservationStatus.pending, _count: { _all: 5 } },
      { status: HotelReservationStatus.cancelled, _count: { _all: 6 } },
    ]);
    prisma.$queryRaw
      .mockResolvedValueOnce([{ date: '2026-11-15', count: 2 }])
      .mockResolvedValueOnce([
        { roomTypeId: 'type-id', name: 'Deluxe', count: 8 },
      ]);
  });

  it('returns dashboard counts and fills missing daily trend dates with zeroes', async () => {
    const recentDate = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    prisma.$queryRaw
      .mockReset()
      .mockResolvedValueOnce([{ date: recentDate, count: 2 }])
      .mockResolvedValueOnce([
        { roomTypeId: 'type-id', name: 'Deluxe', count: 8 },
      ]);

    const result = await service.getDashboard(1, 30);

    expect(result).toMatchObject({
      totalRooms: 12,
      availableRooms: 7,
      occupiedRooms: 3,
      maintenanceRooms: 2,
      todaysCheckIns: 4,
      todaysCheckOuts: 2,
      totalReservations: 40,
      pendingReservations: 5,
      cancelledReservations: 6,
      topRoomTypes: [{ roomTypeId: 'type-id', name: 'Deluxe', count: 8 }],
    });
    expect(result.trend).toHaveLength(30);
    expect(result.trend.find(({ date }) => date === recentDate)?.count).toBe(2);
    expect(result.trend.some(({ count }) => count === 0)).toBe(true);

    const trendSql = prisma.$queryRaw.mock.calls[0][0]
      .join(' ')
      .replace(/\s+/g, ' ');
    expect(trendSql).toContain('GROUP BY 1 ORDER BY 1');

    const availableWhere = prisma.hotelRoom.count.mock.calls[1][0].where;
    expect(availableWhere.status).toBe(HotelRoomStatus.AVAILABLE);
    expect(availableWhere.reservations.none.reservation.is.status).toBe(
      HotelReservationStatus.checked_in,
    );
  });

  it('uses the hotel timezone setting when deriving the calendar day', async () => {
    prisma.setting.findUnique.mockResolvedValue({ value: 'Pacific/Auckland' });

    await service.getDashboard(1, 1);

    expect(prisma.setting.findUnique).toHaveBeenCalledWith({
      where: { key: 'hotelTimezone' },
      select: { value: true },
    });
    expect(prisma.$queryRaw).toHaveBeenCalledTimes(2);
  });

  it('rejects trend ranges outside the supported range', async () => {
    await expect(service.getDashboard(1, 366)).rejects.toThrow(
      'days must be an integer between 1 and 365',
    );
  });
});
