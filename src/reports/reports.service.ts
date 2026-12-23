import { BadRequestException, Injectable } from '@nestjs/common';
import {
  OrderStatus,
  PaymentCollector,
  PaymentMethod,
  PaymentStatus,
  Prisma,
  ShortageStatus,
} from '@prisma/client';
import { RESTAURANT_UTC_OFFSET_HOURS } from '../admin/admin.service.js';
import {
  BUSINESS_DAY_CUTOFF_HOUR,
  addCalendarDays,
  formatBusinessDate,
  getBusinessDateString,
  getBusinessDateWindowUtc,
  parseBusinessDate,
} from '../orders/business-date.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { ReportPreset, ReportsQueryDto } from './dto/reports.dto.js';

export const DELETED_CATEGORY_LABEL = 'Uncategorized (deleted)';

export const REPORT_CATEGORY_NOTE =
  'Past category names are not stored on order items. Deleted dishes keep their original order-time name and price and are grouped under "Uncategorized (deleted)". Dishes moved to a new category appear under their current category.';

const ZERO = new Prisma.Decimal(0);

function resolveRange(query: ReportsQueryDto): {
  preset: ReportPreset;
  fromDate: Date;
  toDate: Date;
} {
  const preset: ReportPreset = query.preset ?? 'today';
  const today = parseBusinessDate(getBusinessDateString());

  if (preset === 'today') {
    return { preset, fromDate: today, toDate: today };
  }
  if (preset === 'week') {
    const weekday = today.getUTCDay();
    const daysSinceMonday = (weekday + 6) % 7;
    return {
      preset,
      fromDate: addCalendarDays(today, -daysSinceMonday),
      toDate: today,
    };
  }
  if (preset === 'month') {
    const fromDate = new Date(
      Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1),
    );
    return { preset, fromDate, toDate: today };
  }

  if (!query.from || !query.to) {
    throw new BadRequestException(
      'Custom range requires both from and to dates (YYYY-MM-DD).',
    );
  }
  const fromDate = parseBusinessDate(query.from);
  const toDate = parseBusinessDate(query.to);
  if (fromDate.getTime() > toDate.getTime()) {
    throw new BadRequestException('Start date must be on or before end date.');
  }
  return { preset, fromDate, toDate };
}

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async getReports(query: ReportsQueryDto) {
    const { preset, fromDate, toDate } = resolveRange(query);
    const { startUtc, endExclusiveUtc } = getBusinessDateWindowUtc(
      fromDate,
      toDate,
    );

    const [ordersInRange, paymentsByWindow, settlementsInRange, openShortages] =
      await Promise.all([
        this.prisma.order.findMany({
          where: {
            businessDate: { gte: fromDate, lte: toDate },
          },
          include: {
            waiter: {
              select: {
                admin_id: true,
                name: true,
                email: true,
                is_active: true,
              },
            },
            items: {
              include: {
                foodItem: {
                  select: {
                    food_id: true,
                    category: { select: { name: true } },
                  },
                },
              },
            },
            payments: true,
            voidRecord: true,
          },
        }),
        this.prisma.orderPayment.findMany({
          where: {
            reversedAt: null,
            recordedAt: { gte: startUtc, lt: endExclusiveUtc },
            order: { orderStatus: { not: OrderStatus.voided } },
          },
          include: {
            recordedBy: {
              select: {
                admin_id: true,
                name: true,
                email: true,
                role: true,
              },
            },
          },
        }),
        this.prisma.waiterSettlement.findMany({
          where: {
            businessDate: { gte: fromDate, lte: toDate },
          },
          include: {
            settledBy: {
              select: {
                admin_id: true,
                name: true,
                email: true,
                role: true,
              },
            },
          },
        }),
        this.prisma.waiterSettlement.findMany({
          where: { shortageStatus: ShortageStatus.open },
          select: {
            waiterId: true,
            expectedAmount: true,
            submittedAmount: true,
            resolvedAmount: true,
          },
        }),
      ]);

    let soldTotal = ZERO;
    let collectedTotal = ZERO;
    let collectedByWaiter = ZERO;
    let collectedByCashier = ZERO;
    let unpaidTotal = ZERO;
    let voidedTotal = ZERO;
    let soldOrdersCount = 0;
    let servedOrdersCount = 0;
    let openOrdersCount = 0;
    let unpaidOrdersCount = 0;
    let voidedOrdersCount = 0;
    let removedItemsCount = 0;
    let removedItemsValue = ZERO;

    const openShortageByWaiter = new Map<number, Prisma.Decimal>();
    let openShortagesTotal = ZERO;
    for (const s of openShortages) {
      const rem = Prisma.Decimal.max(
        ZERO,
        s.expectedAmount.sub(s.submittedAmount).sub(s.resolvedAmount),
      );
      openShortagesTotal = openShortagesTotal.add(rem);
      openShortageByWaiter.set(
        s.waiterId,
        (openShortageByWaiter.get(s.waiterId) ?? ZERO).add(rem),
      );
    }

    type WaiterAcc = {
      waiterId: number;
      name: string;
      email: string;
      isActive: boolean;
      servedOrdersCount: number;
      totalOrdersCount: number;
      voidedCount: number;
      itemsSold: number;
      salesValue: Prisma.Decimal;
      collectedValue: Prisma.Decimal;
    };
    const waiterMap = new Map<number, WaiterAcc>();

    type DishAcc = {
      key: string;
      foodItemId: number | null;
      name: string;
      categoryName: string;
      isDeleted: boolean;
      quantity: number;
      salesValue: Prisma.Decimal;
    };
    const dishMap = new Map<string, DishAcc>();

    for (const order of ordersInRange) {
      let waiterAcc = waiterMap.get(order.waiterId);
      if (!waiterAcc) {
        waiterAcc = {
          waiterId: order.waiter.admin_id,
          name: order.waiter.name,
          email: order.waiter.email,
          isActive: order.waiter.is_active,
          servedOrdersCount: 0,
          totalOrdersCount: 0,
          voidedCount: 0,
          itemsSold: 0,
          salesValue: ZERO,
          collectedValue: ZERO,
        };
        waiterMap.set(order.waiterId, waiterAcc);
      }

      if (order.orderStatus === OrderStatus.voided) {
        voidedOrdersCount += 1;
        waiterAcc.voidedCount += 1;
        const voidAmt = order.voidRecord?.voidedAmount ?? order.totalAmount;
        voidedTotal = voidedTotal.add(voidAmt);
        continue;
      }

      soldOrdersCount += 1;
      waiterAcc.totalOrdersCount += 1;
      if (order.orderStatus === OrderStatus.served) {
        servedOrdersCount += 1;
        waiterAcc.servedOrdersCount += 1;
      } else {
        openOrdersCount += 1;
      }

      let orderSales = ZERO;
      for (const item of order.items) {
        const lineValue = item.unitPriceSnapshot.mul(item.quantity);
        if (item.removedAt !== null) {
          removedItemsCount += item.quantity;
          removedItemsValue = removedItemsValue.add(lineValue);
          continue;
        }

        orderSales = orderSales.add(lineValue);
        waiterAcc.itemsSold += item.quantity;

        const isDeleted = item.foodItemId === null || item.foodItem === null;
        const key = isDeleted
          ? `deleted:${item.nameSnapshot.toLowerCase()}`
          : `food:${item.foodItemId}`;
        const categoryName = isDeleted
          ? DELETED_CATEGORY_LABEL
          : item.foodItem!.category.name;

        let dishAcc = dishMap.get(key);
        if (!dishAcc) {
          dishAcc = {
            key,
            foodItemId: isDeleted ? null : item.foodItemId,
            name: item.nameSnapshot,
            categoryName,
            isDeleted,
            quantity: 0,
            salesValue: ZERO,
          };
          dishMap.set(key, dishAcc);
        }
        dishAcc.quantity += item.quantity;
        dishAcc.salesValue = dishAcc.salesValue.add(lineValue);
      }

      soldTotal = soldTotal.add(orderSales);
      waiterAcc.salesValue = waiterAcc.salesValue.add(orderSales);

      let orderPaid = ZERO;
      for (const p of order.payments) {
        if (p.reversedAt !== null) continue;
        orderPaid = orderPaid.add(p.amount);
        if (p.collectedBy === PaymentCollector.waiter) {
          collectedByWaiter = collectedByWaiter.add(p.amount);
        } else {
          collectedByCashier = collectedByCashier.add(p.amount);
        }
      }
      collectedTotal = collectedTotal.add(orderPaid);
      waiterAcc.collectedValue = waiterAcc.collectedValue.add(orderPaid);

      const balance = Prisma.Decimal.max(ZERO, orderSales.sub(orderPaid));
      if (
        balance.gt(0) ||
        order.paymentStatus === PaymentStatus.unpaid ||
        order.paymentStatus === PaymentStatus.partial
      ) {
        unpaidTotal = unpaidTotal.add(balance);
        if (balance.gt(0)) {
          unpaidOrdersCount += 1;
        }
      }
    }

    const waiters = [...waiterMap.values()]
      .sort((a, b) => {
        const cmpSales = b.salesValue.cmp(a.salesValue);
        if (cmpSales !== 0) return cmpSales;
        if (b.servedOrdersCount !== a.servedOrdersCount) {
          return b.servedOrdersCount - a.servedOrdersCount;
        }
        return a.name.localeCompare(b.name);
      })
      .map((w, idx) => ({
        rank: idx + 1,
        waiterId: w.waiterId,
        name: w.name,
        email: w.email,
        isActive: w.isActive,
        servedOrdersCount: w.servedOrdersCount,
        totalOrdersCount: w.totalOrdersCount,
        voidedCount: w.voidedCount,
        itemsSold: w.itemsSold,
        salesValue: w.salesValue.toFixed(2),
        collectedValue: w.collectedValue.toFixed(2),
        openShortageBalance: (
          openShortageByWaiter.get(w.waiterId) ?? ZERO
        ).toFixed(2),
      }));

    type CashierAcc = {
      userId: number;
      name: string;
      email: string;
      role: string;
      paymentsCount: number;
      paymentsTotal: Prisma.Decimal;
      byMethod: Record<PaymentMethod, Prisma.Decimal>;
      settlementsCompletedCount: number;
      settlementsExpectedTotal: Prisma.Decimal;
      settlementsSubmittedTotal: Prisma.Decimal;
    };
    const cashierMap = new Map<number, CashierAcc>();
    const ensureCashier = (u: {
      admin_id: number;
      name: string;
      email: string;
      role: string;
    }): CashierAcc => {
      let acc = cashierMap.get(u.admin_id);
      if (!acc) {
        acc = {
          userId: u.admin_id,
          name: u.name,
          email: u.email,
          role: u.role,
          paymentsCount: 0,
          paymentsTotal: ZERO,
          byMethod: {
            cash: ZERO,
            card: ZERO,
            transfer: ZERO,
            mobile_money: ZERO,
          },
          settlementsCompletedCount: 0,
          settlementsExpectedTotal: ZERO,
          settlementsSubmittedTotal: ZERO,
        };
        cashierMap.set(u.admin_id, acc);
      }
      return acc;
    };

    for (const p of paymentsByWindow) {
      const acc = ensureCashier(p.recordedBy);
      acc.paymentsCount += 1;
      acc.paymentsTotal = acc.paymentsTotal.add(p.amount);
      acc.byMethod[p.method] = acc.byMethod[p.method].add(p.amount);
    }

    for (const s of settlementsInRange) {
      const acc = ensureCashier(s.settledBy);
      acc.settlementsCompletedCount += 1;
      acc.settlementsExpectedTotal = acc.settlementsExpectedTotal.add(
        s.expectedAmount,
      );
      acc.settlementsSubmittedTotal = acc.settlementsSubmittedTotal.add(
        s.submittedAmount,
      );
    }

    const cashiers = [...cashierMap.values()]
      .sort((a, b) => {
        const cmpPay = b.paymentsTotal.cmp(a.paymentsTotal);
        if (cmpPay !== 0) return cmpPay;
        return a.name.localeCompare(b.name);
      })
      .map((c) => ({
        userId: c.userId,
        name: c.name,
        email: c.email,
        role: c.role,
        paymentsCount: c.paymentsCount,
        paymentsTotal: c.paymentsTotal.toFixed(2),
        byMethod: {
          cash: c.byMethod.cash.toFixed(2),
          card: c.byMethod.card.toFixed(2),
          transfer: c.byMethod.transfer.toFixed(2),
          mobile_money: c.byMethod.mobile_money.toFixed(2),
        },
        settlementsCompletedCount: c.settlementsCompletedCount,
        settlementsExpectedTotal: c.settlementsExpectedTotal.toFixed(2),
        settlementsSubmittedTotal: c.settlementsSubmittedTotal.toFixed(2),
      }));

    const dishesList = [...dishMap.values()].sort((a, b) => {
      if (b.quantity !== a.quantity) return b.quantity - a.quantity;
      const cmpVal = b.salesValue.cmp(a.salesValue);
      if (cmpVal !== 0) return cmpVal;
      return a.name.localeCompare(b.name);
    });

    const catMap = new Map<
      string,
      {
        categoryName: string;
        isDeletedBucket: boolean;
        dishCount: number;
        quantity: number;
        salesValue: Prisma.Decimal;
      }
    >();
    for (const d of dishesList) {
      let c = catMap.get(d.categoryName);
      if (!c) {
        c = {
          categoryName: d.categoryName,
          isDeletedBucket: d.isDeleted,
          dishCount: 0,
          quantity: 0,
          salesValue: ZERO,
        };
        catMap.set(d.categoryName, c);
      }
      c.dishCount += 1;
      c.quantity += d.quantity;
      c.salesValue = c.salesValue.add(d.salesValue);
    }

    const serializeDish = (d: DishAcc) => ({
      key: d.key,
      foodItemId: d.foodItemId,
      name: d.name,
      categoryName: d.categoryName,
      isDeleted: d.isDeleted,
      quantity: d.quantity,
      salesValue: d.salesValue.toFixed(2),
    });

    const bestSellers = dishesList.slice(0, 5).map(serializeDish);
    const worstSellers = [...dishesList]
      .sort((a, b) => {
        if (a.quantity !== b.quantity) return a.quantity - b.quantity;
        const cmpVal = a.salesValue.cmp(b.salesValue);
        if (cmpVal !== 0) return cmpVal;
        return a.name.localeCompare(b.name);
      })
      .slice(0, 5)
      .map(serializeDish);

    const categories = [...catMap.values()]
      .sort((a, b) => {
        if (a.isDeletedBucket !== b.isDeletedBucket) {
          return a.isDeletedBucket ? 1 : -1;
        }
        const cmpVal = b.salesValue.cmp(a.salesValue);
        if (cmpVal !== 0) return cmpVal;
        return a.categoryName.localeCompare(b.categoryName);
      })
      .map((c) => ({
        categoryName: c.categoryName,
        isDeletedBucket: c.isDeletedBucket,
        dishCount: c.dishCount,
        quantity: c.quantity,
        salesValue: c.salesValue.toFixed(2),
      }));

    return {
      range: {
        preset,
        from: formatBusinessDate(fromDate),
        to: formatBusinessDate(toDate),
        cutoffHour: BUSINESS_DAY_CUTOFF_HOUR,
        utcOffsetHours: RESTAURANT_UTC_OFFSET_HOURS,
      },
      categoryNote: REPORT_CATEGORY_NOTE,
      summary: {
        soldTotal: soldTotal.toFixed(2),
        collectedTotal: collectedTotal.toFixed(2),
        collectedByWaiter: collectedByWaiter.toFixed(2),
        collectedByCashier: collectedByCashier.toFixed(2),
        unpaidTotal: unpaidTotal.toFixed(2),
        voidedTotal: voidedTotal.toFixed(2),
        soldOrdersCount,
        servedOrdersCount,
        openOrdersCount,
        unpaidOrdersCount,
        voidedOrdersCount,
        removedItemsCount,
        removedItemsValue: removedItemsValue.toFixed(2),
        openShortagesTotal: openShortagesTotal.toFixed(2),
      },
      waiters,
      cashiers,
      food: {
        dishes: dishesList.map(serializeDish),
        categories,
        bestSellers,
        worstSellers,
      },
    };
  }
}
