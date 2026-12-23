import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { AdminRole, OrderStatus, PaymentStatus, Prisma } from '@prisma/client';
import { describe, expect, it, vi } from 'vitest';
import { OrdersService } from './orders.service.js';

describe('OrdersService', () => {
  it('rejects unavailable menu items inside the transaction when creating an order', async () => {
    const prisma = {
      order: { findUnique: vi.fn().mockResolvedValue(null) },
      $transaction: vi.fn((cb: (tx: unknown) => unknown) =>
        cb({
          foodItem: { findMany: vi.fn().mockResolvedValue([]) },
        }),
      ),
    };
    const service = new OrdersService(prisma as never);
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
    const service = new OrdersService(prisma as never);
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
    const service = new OrdersService(prisma as never);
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
    const service = new OrdersService(prisma as never);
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
    const service = new OrdersService({} as never);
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
