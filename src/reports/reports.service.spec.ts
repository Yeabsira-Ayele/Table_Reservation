import { BadRequestException } from '@nestjs/common';
import {
  AdminRole,
  OrderStatus,
  PaymentCollector,
  PaymentMethod,
  PaymentStatus,
  Prisma,
} from '@prisma/client';
import { describe, expect, it, vi } from 'vitest';
import {
  DELETED_CATEGORY_LABEL,
  ReportsService,
} from './reports.service.js';

const d = (v: string | number) => new Prisma.Decimal(v);

function makeFixturePrisma(fixture: {
  orders?: unknown[];
  paymentsByWindow?: unknown[];
  settlements?: unknown[];
  openShortages?: unknown[];
}) {
  return {
    order: { findMany: vi.fn().mockResolvedValue(fixture.orders ?? []) },
    orderPayment: {
      findMany: vi.fn().mockResolvedValue(fixture.paymentsByWindow ?? []),
    },
    waiterSettlement: {
      findMany: vi
        .fn()
        .mockResolvedValueOnce(fixture.settlements ?? [])
        .mockResolvedValueOnce(fixture.openShortages ?? []),
    },
  };
}

describe('ReportsService', () => {
  it('excludes voided orders, removed items and reversed payments from sales totals and keeps sold separate from collected', async () => {
    const prisma = makeFixturePrisma({
      orders: [
        {
          id: 'o1',
          waiterId: 10,
          orderStatus: OrderStatus.served,
          paymentStatus: PaymentStatus.partial,
          totalAmount: d('250.00'),
          paidAmount: d('100.00'),
          waiter: {
            admin_id: 10,
            name: 'Ada',
            email: 'ada@example.com',
            is_active: true,
          },
          items: [
            {
              foodItemId: 1,
              nameSnapshot: 'Kitfo',
              unitPriceSnapshot: d('250.00'),
              quantity: 1,
              removedAt: null,
              foodItem: { food_id: 1, category: { name: 'Mains' } },
            },
            {
              foodItemId: 2,
              nameSnapshot: 'Tea',
              unitPriceSnapshot: d('40.00'),
              quantity: 2,
              removedAt: new Date('2026-12-22T12:00:00Z'),
              foodItem: { food_id: 2, category: { name: 'Drinks' } },
            },
          ],
          payments: [
            {
              amount: d('100.00'),
              collectedBy: PaymentCollector.waiter,
              reversedAt: null,
            },
            {
              amount: d('150.00'),
              collectedBy: PaymentCollector.cashier,
              reversedAt: new Date('2026-12-22T13:00:00Z'),
            },
          ],
          voidRecord: null,
        },
        {
          id: 'o2',
          waiterId: 10,
          orderStatus: OrderStatus.voided,
          paymentStatus: PaymentStatus.unpaid,
          totalAmount: d('300.00'),
          paidAmount: d('0.00'),
          waiter: {
            admin_id: 10,
            name: 'Ada',
            email: 'ada@example.com',
            is_active: true,
          },
          items: [
            {
              foodItemId: 1,
              nameSnapshot: 'Kitfo',
              unitPriceSnapshot: d('300.00'),
              quantity: 1,
              removedAt: null,
              foodItem: { food_id: 1, category: { name: 'Mains' } },
            },
          ],
          payments: [],
          voidRecord: { voidedAmount: d('300.00') },
        },
      ],
    });

    const service = new ReportsService(prisma as never);
    const report = await service.getReports({
      preset: 'custom',
      from: '2026-12-22',
      to: '2026-12-22',
    });

    expect(report.summary.soldTotal).toBe('250.00');
    expect(report.summary.collectedTotal).toBe('100.00');
    expect(report.summary.collectedByWaiter).toBe('100.00');
    expect(report.summary.collectedByCashier).toBe('0.00');
    expect(report.summary.unpaidTotal).toBe('150.00');
    expect(report.summary.voidedTotal).toBe('300.00');
    expect(report.summary.voidedOrdersCount).toBe(1);
    expect(report.summary.removedItemsCount).toBe(2);
    expect(report.summary.removedItemsValue).toBe('80.00');
  });

  it('ranks waiters by sales value and includes open shortages from all dates', async () => {
    const prisma = makeFixturePrisma({
      orders: [
        {
          id: 'o1',
          waiterId: 1,
          orderStatus: OrderStatus.served,
          paymentStatus: PaymentStatus.paid,
          totalAmount: d('100.00'),
          paidAmount: d('100.00'),
          waiter: {
            admin_id: 1,
            name: 'First',
            email: 'first@example.com',
            is_active: true,
          },
          items: [
            {
              foodItemId: 1,
              nameSnapshot: 'Burger',
              unitPriceSnapshot: d('100.00'),
              quantity: 1,
              removedAt: null,
              foodItem: { food_id: 1, category: { name: 'Mains' } },
            },
          ],
          payments: [
            {
              amount: d('100.00'),
              collectedBy: PaymentCollector.waiter,
              reversedAt: null,
            },
          ],
          voidRecord: null,
        },
        {
          id: 'o2',
          waiterId: 2,
          orderStatus: OrderStatus.served,
          paymentStatus: PaymentStatus.paid,
          totalAmount: d('400.00'),
          paidAmount: d('400.00'),
          waiter: {
            admin_id: 2,
            name: 'Top',
            email: 'top@example.com',
            is_active: true,
          },
          items: [
            {
              foodItemId: 1,
              nameSnapshot: 'Burger',
              unitPriceSnapshot: d('200.00'),
              quantity: 2,
              removedAt: null,
              foodItem: { food_id: 1, category: { name: 'Mains' } },
            },
          ],
          payments: [
            {
              amount: d('400.00'),
              collectedBy: PaymentCollector.cashier,
              reversedAt: null,
            },
          ],
          voidRecord: null,
        },
      ],
      openShortages: [
        {
          waiterId: 1,
          expectedAmount: d('200.00'),
          submittedAmount: d('150.00'),
          resolvedAmount: d('10.00'),
        },
      ],
    });

    const service = new ReportsService(prisma as never);
    const report = await service.getReports({
      preset: 'custom',
      from: '2026-12-22',
      to: '2026-12-22',
    });

    expect(report.waiters.map((w) => [w.rank, w.name, w.salesValue])).toEqual([
      [1, 'Top', '400.00'],
      [2, 'First', '100.00'],
    ]);
    expect(report.waiters[1].openShortageBalance).toBe('40.00');
    expect(report.summary.openShortagesTotal).toBe('40.00');
  });

  it('groups cashier payments by method inside the 4 AM UTC+3 window and totals completed settlements', async () => {
    const prisma = makeFixturePrisma({
      paymentsByWindow: [
        {
          amount: d('120.00'),
          method: PaymentMethod.cash,
          recordedBy: {
            admin_id: 5,
            name: 'Cathy',
            email: 'cathy@example.com',
            role: AdminRole.cashier,
          },
        },
        {
          amount: d('80.50'),
          method: PaymentMethod.mobile_money,
          recordedBy: {
            admin_id: 5,
            name: 'Cathy',
            email: 'cathy@example.com',
            role: AdminRole.cashier,
          },
        },
      ],
      settlements: [
        {
          expectedAmount: d('120.00'),
          submittedAmount: d('115.00'),
          settledBy: {
            admin_id: 5,
            name: 'Cathy',
            email: 'cathy@example.com',
            role: AdminRole.cashier,
          },
        },
      ],
    });

    const service = new ReportsService(prisma as never);
    const report = await service.getReports({
      preset: 'custom',
      from: '2026-12-22',
      to: '2026-12-22',
    });

    expect(prisma.orderPayment.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          reversedAt: null,
          recordedAt: {
            gte: new Date('2026-12-22T01:00:00.000Z'),
            lt: new Date('2026-12-23T01:00:00.000Z'),
          },
        }),
      }),
    );

    expect(report.cashiers).toEqual([
      {
        userId: 5,
        name: 'Cathy',
        email: 'cathy@example.com',
        role: 'cashier',
        paymentsCount: 2,
        paymentsTotal: '200.50',
        byMethod: {
          cash: '120.00',
          card: '0.00',
          transfer: '0.00',
          mobile_money: '80.50',
        },
        settlementsCompletedCount: 1,
        settlementsExpectedTotal: '120.00',
        settlementsSubmittedTotal: '115.00',
      },
    ]);
  });

  it('groups deleted dishes under Uncategorized (deleted) keeping snapshot name and price, and moved dishes under current category', async () => {
    const prisma = makeFixturePrisma({
      orders: [
        {
          id: 'o1',
          waiterId: 1,
          orderStatus: OrderStatus.served,
          paymentStatus: PaymentStatus.paid,
          totalAmount: d('350.00'),
          paidAmount: d('350.00'),
          waiter: {
            admin_id: 1,
            name: 'Ada',
            email: 'ada@example.com',
            is_active: true,
          },
          items: [
            {
              foodItemId: null,
              nameSnapshot: 'Old Special',
              unitPriceSnapshot: d('150.00'),
              quantity: 1,
              removedAt: null,
              foodItem: null,
            },
            {
              foodItemId: 4,
              nameSnapshot: 'Moved Dish',
              unitPriceSnapshot: d('100.00'),
              quantity: 2,
              removedAt: null,
              foodItem: { food_id: 4, category: { name: 'Chef Specials' } },
            },
          ],
          payments: [
            {
              amount: d('350.00'),
              collectedBy: PaymentCollector.cashier,
              reversedAt: null,
            },
          ],
          voidRecord: null,
        },
      ],
    });

    const service = new ReportsService(prisma as never);
    const report = await service.getReports({
      preset: 'custom',
      from: '2026-12-22',
      to: '2026-12-22',
    });

    expect(report.categoryNote).toContain(DELETED_CATEGORY_LABEL);
    expect(report.food.dishes.find((x) => x.isDeleted)).toMatchObject({
      name: 'Old Special',
      categoryName: DELETED_CATEGORY_LABEL,
      salesValue: '150.00',
      quantity: 1,
    });
    expect(report.food.dishes.find((x) => x.foodItemId === 4)).toMatchObject({
      name: 'Moved Dish',
      categoryName: 'Chef Specials',
      salesValue: '200.00',
      quantity: 2,
    });
    expect(report.food.bestSellers[0].name).toBe('Moved Dish');
    expect(report.food.worstSellers[0].name).toBe('Old Special');
    expect(
      report.food.categories.map((c) => [c.categoryName, c.isDeletedBucket]),
    ).toEqual([
      ['Chef Specials', false],
      [DELETED_CATEGORY_LABEL, true],
    ]);
  });

  it('rejects custom range when from or to is missing', async () => {
    const service = new ReportsService(makeFixturePrisma({}) as never);
    await expect(
      service.getReports({ preset: 'custom', from: '2026-12-22' }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects custom range when from is after to', async () => {
    const service = new ReportsService(makeFixturePrisma({}) as never);
    await expect(
      service.getReports({
        preset: 'custom',
        from: '2026-12-23',
        to: '2026-12-22',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('returns empty zeroed report when no orders or payments exist', async () => {
    const service = new ReportsService(makeFixturePrisma({}) as never);
    const report = await service.getReports({ preset: 'today' });
    expect(report.summary.soldTotal).toBe('0.00');
    expect(report.summary.collectedTotal).toBe('0.00');
    expect(report.waiters).toEqual([]);
    expect(report.cashiers).toEqual([]);
    expect(report.food.dishes).toEqual([]);
    expect(report.food.bestSellers).toEqual([]);
    expect(report.food.worstSellers).toEqual([]);
  });
});
