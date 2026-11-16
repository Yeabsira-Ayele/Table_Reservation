import { AdminRole } from '@prisma/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HotelGuestsService } from './hotel-guests.service.js';

describe('HotelGuestsService', () => {
  const guestId = 'c41f342e-8d76-4732-8d1d-bbd6b14d69b1';
  const details = {
    id: 'e1174ad5-f6ef-49c7-a31a-9bcd9ad3f461',
    customerId: guestId,
    nationality: 'Canadian',
    dateOfBirth: new Date('1990-01-02T00:00:00.000Z'),
    passportNumber: 'AB1234567',
    address: '1 Main Street',
  };
  const tx = {
    customer: { findUnique: vi.fn(), update: vi.fn() },
    guestDetails: { findUnique: vi.fn(), upsert: vi.fn() },
    auditLog: { create: vi.fn() },
  };
  const prisma = {
    admin: { findUnique: vi.fn() },
    customer: { findMany: vi.fn(), findUnique: vi.fn() },
    $transaction: vi.fn((callback: (transaction: typeof tx) => unknown) => callback(tx)),
  };
  let service: HotelGuestsService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new HotelGuestsService(prisma as never);
    prisma.admin.findUnique.mockResolvedValue({
      role: AdminRole.staff,
      is_active: true,
    });
    tx.auditLog.create.mockResolvedValue({});
  });

  it('masks passport numbers for staff and returns only hotel reservation history', async () => {
    prisma.customer.findUnique.mockResolvedValue({
      id: guestId,
      name: 'Guest',
      phone: '+1234567890',
      email: null,
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      updatedAt: new Date('2026-01-02T00:00:00.000Z'),
      guestDetails: details,
      hotelReservations: [
        {
          id: 'reservation-id',
          bookingReference: 'HTL123',
          checkInDate: new Date('2026-12-01T00:00:00.000Z'),
          checkOutDate: new Date('2026-12-03T00:00:00.000Z'),
          adults: 2,
          children: 0,
          status: 'confirmed',
          totalAmount: { toFixed: () => '500.00' },
        },
      ],
      bookings: [{ id: 'restaurant-booking-must-not-leak' }],
    });

    const result = await service.get(7, guestId);

    expect(result.guestDetails?.passportNumber).toBe('***567');
    expect(result.hotelReservations).toHaveLength(1);
    expect(JSON.stringify(result)).not.toContain('restaurant-booking-must-not-leak');
    expect(JSON.stringify(result)).not.toContain('AB1234567');
  });

  it('allows owners and admins to view the full passport number', async () => {
    prisma.admin.findUnique.mockResolvedValue({
      role: AdminRole.admin,
      is_active: true,
    });
    prisma.customer.findUnique.mockResolvedValue({
      id: guestId,
      name: 'Guest',
      phone: '+1234567890',
      email: null,
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      updatedAt: new Date('2026-01-02T00:00:00.000Z'),
      guestDetails: details,
      hotelReservations: [],
    });

    const result = await service.get(7, guestId);

    expect(result.guestDetails?.passportNumber).toBe('AB1234567');
  });

  it('audits GuestDetails changes and masks the response for staff', async () => {
    tx.customer.findUnique.mockResolvedValue({ id: guestId });
    tx.guestDetails.findUnique.mockResolvedValue(null);
    tx.guestDetails.upsert.mockResolvedValue(details);

    const result = await service.updateDetails(7, guestId, {
      nationality: 'Canadian',
      dateOfBirth: '1990-01-02',
      passportNumber: 'AB1234567',
      address: '1 Main Street',
    });

    expect(result.passportNumber).toBe('***567');
    expect(tx.auditLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          action: 'hotel_guest.details.create',
          entity: 'GuestDetails',
        }),
      }),
    );
  });
});
