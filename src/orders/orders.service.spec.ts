import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { AdminRole, OrderStatus, PaymentStatus, Prisma } from '@prisma/client';
import { describe, expect, it, vi } from 'vitest';
import { OrdersService } from './orders.service.js';

describe('OrdersService', () => {
  it('returns the existing order for duplicate client order keys', async () => {
    const existing = {
      id: 'order-1',
      orderNumber: 1,
      clientOrderKey: 'order-key-1234',
      businessDate: new Date('2026-01-01T00:00:00Z'),
      waiterId: 10,
      waiter: { admin_id: 10, name: 'Waiter', email: 'w@test', role: AdminRole.waiter },
      table: null,
      bookingGroupId: null,
      notes: null,
      orderStatus: OrderStatus.open,
      paymentStatus: PaymentStatus.unpaid,
      totalAmount: new Prisma.Decimal(10),
      paidAmount: new Prisma.Decimal(0),
      servedAt: null,
      createdAt: new Date('2026-01-01T00:00:00Z'),
      updatedAt: new Date('2026-01-01T00:00:00Z'),
      items: [],
      payments: [],
      voidRecord: null,
    };
    const prisma = { order: { findUnique: vi.fn().mockResolvedValue(existing) } };
    const service = new OrdersService(prisma as never, { publish: vi.fn() } as never);
    await expect(
      service.create(
        { clientOrderKey: 'order-key-1234', items: [] },
        { id: 10, role: AdminRole.waiter },
      ),
    ).resolves.toMatchObject({ id: 'order-1', clientOrderKey: 'order-key-1234' });
  });

  it('returns the existing order for a duplicate payment key', async () => {
    const prisma = {
      orderPayment: {
        findUnique: vi.fn().mockResolvedValue({
          id: 'payment-1',
          orderId: 'order-1',
          amount: new Prisma.Decimal(10),
        }),
      },
    };
    const service = new OrdersService(prisma as never, { publish: vi.fn() } as never);
    vi.spyOn(service, 'findOne').mockResolvedValue({ id: 'order-1' } as never);
    await expect(
      service.recordPayment(
        'order-1',
        { clientPaymentKey: 'payment-key-1234', amount: '10', method: 'cash', collectedBy: 'waiter' } as never,
        { id: 10, role: AdminRole.waiter },
      ),
    ).resolves.toMatchObject({ id: 'order-1' });
  });

  it('rejects a reused payment key on a different order', async () => {
    const prisma = {
      orderPayment: {
        findUnique: vi.fn().mockResolvedValue({
          id: 'payment-1',
          orderId: 'order-1',
          amount: new Prisma.Decimal(10),
        }),
      },
    };
    const service = new OrdersService(prisma as never, { publish: vi.fn() } as never);
    await expect(
      service.recordPayment(
        'order-2',
        { clientPaymentKey: 'payment-key-1234', amount: '10', method: 'cash', collectedBy: 'waiter' } as never,
        { id: 10, role: AdminRole.waiter },
      ),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('rejects a reused payment key with a different amount', async () => {
    const prisma = {
      orderPayment: {
        findUnique: vi.fn().mockResolvedValue({
          id: 'payment-1',
          orderId: 'order-1',
          amount: new Prisma.Decimal(10),
        }),
      },
    };
    const service = new OrdersService(prisma as never, { publish: vi.fn() } as never);
    await expect(
      service.recordPayment(
        'order-1',
        { clientPaymentKey: 'payment-key-1234', amount: '11', method: 'cash', collectedBy: 'waiter' } as never,
        { id: 10, role: AdminRole.waiter },
      ),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('rejects unavailable menu items inside the transaction when creating an order', async () => {
    const prisma = {
      order: { findUnique: vi.fn().mockResolvedValue(null) },
      $transaction: vi.fn((cb: (tx: unknown) => unknown) =>
        cb({
          foodItem: { findMany: vi.fn().mockResolvedValue([]) },
        }),
      ),
    };
    const service = new OrdersService(prisma as never, { publish: vi.fn() } as never);
    await expect(
      service.create(
        {
          clientOrderKey: 'order-key-1234',
          items: [{ foodItemId: 99, quantity: 1 }],
        },
        { id: 10, role: AdminRole.waiter },
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('forbids waiter from editing items after order is served', async () => {
    const prisma = {
      $transaction: vi.fn((cb: (tx: unknown) => unknown) =>
        cb({
          order: {
            findUnique: vi.fn().mockResolvedValue({
              id: 'o1',
              waiterId: 10,
              orderStatus: OrderStatus.served,
              paymentStatus: PaymentStatus.unpaid,
              paidAmount: new Prisma.Decimal(0),
            }),
          },
        }),
      ),
    };
    const service = new OrdersService(prisma as never, { publish: vi.fn() } as never);
    await expect(
      service.updateItemQuantity(
        'o1',
        'i1',
        { quantity: 2, reason: 'Guest changed mind' },
        { id: 10, role: AdminRole.waiter },
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('forbids cashier from voiding an order that already has payments', async () => {
    const prisma = {
      $transaction: vi.fn((cb: (tx: unknown) => unknown) =>
        cb({
          order: {
            findUnique: vi.fn().mockResolvedValue({
              id: 'o1',
              orderStatus: OrderStatus.served,
              totalAmount: new Prisma.Decimal(100),
              paidAmount: new Prisma.Decimal(50),
              payments: [{ id: 'p1', amount: new Prisma.Decimal(50) }],
            }),
          },
        }),
      ),
    };
    const service = new OrdersService(prisma as never, { publish: vi.fn() } as never);
    await expect(
      service.voidOrder(
        'o1',
        { reason: 'Customer cancelled' },
        { id: 3, role: AdminRole.cashier },
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('blocks reversing a settled payment with ConflictException', async () => {
    const prisma = {
      $transaction: vi.fn((cb: (tx: unknown) => unknown) =>
        cb({
          orderPayment: {
            findFirst: vi.fn().mockResolvedValue({
              id: 'p1',
              orderId: 'o1',
              settlementId: 's1',
              reversedAt: null,
              amount: new Prisma.Decimal(50),
            }),
          },
        }),
      ),
    };
    const service = new OrdersService(prisma as never, { publish: vi.fn() } as never);
    await expect(
      service.reversePayment(
        'o1',
        'p1',
        { reason: 'Entered twice' },
        { id: 1, role: AdminRole.owner },
      ),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('forbids non-owner/admin from reversing a payment', async () => {
    const service = new OrdersService({} as never, { publish: vi.fn() } as never);
    await expect(
      service.reversePayment(
        'o1',
        'p1',
        { reason: 'Wrong amount' },
        { id: 3, role: AdminRole.cashier },
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });
});
