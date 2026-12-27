import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  AdminRole,
  OrderStatus,
  PaymentCollector,
  PaymentStatus,
  Prisma,
  ShortageStatus,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  diffBusinessDays,
  formatBusinessDate,
  getBusinessDateString,
  parseBusinessDate,
} from '../orders/business-date.js';
import {
  CreateSettlementDto,
  ResolveShortageDto,
} from './dto/settlements.dto.js';
import { LiveEventsService } from '../live-events/live-events.service.js';

const CLEAN_SETTLEMENT_INCLUDE = {
  waiter: {
    select: { admin_id: true, name: true, email: true, is_active: true },
  },
  settledBy: { select: { admin_id: true, name: true } },
  payments: { select: { id: true } },
  shortageResolutions: {
    orderBy: { resolvedAt: 'asc' as const },
    include: {
      resolvedBy: { select: { admin_id: true, name: true } },
    },
  },
} as const;

type SettlementWithRelations = Prisma.WaiterSettlementGetPayload<{
  include: typeof CLEAN_SETTLEMENT_INCLUDE;
}>;

function serializeSettlement(row: SettlementWithRelations) {
  const remaining =
    row.shortageStatus === ShortageStatus.open
      ? Prisma.Decimal.max(
          new Prisma.Decimal(0),
          row.expectedAmount.sub(row.submittedAmount).sub(row.resolvedAmount),
        )
      : new Prisma.Decimal(0);
  const ackIds = Array.isArray(row.acknowledgedUnpaidOrderIds)
    ? row.acknowledgedUnpaidOrderIds.filter(
        (v): v is string => typeof v === 'string',
      )
    : [];
  return {
    id: row.id,
    businessDate: formatBusinessDate(row.businessDate),
    waiter: {
      id: row.waiter.admin_id,
      name: row.waiter.name,
      email: row.waiter.email,
      isActive: row.waiter.is_active,
    },
    settledBy: { id: row.settledBy.admin_id, name: row.settledBy.name },
    expectedAmount: row.expectedAmount.toFixed(2),
    submittedAmount: row.submittedAmount.toFixed(2),
    variance: row.variance.toFixed(2),
    shortageStatus: row.shortageStatus,
    resolvedAmount: row.resolvedAmount.toFixed(2),
    remainingShortage: remaining.toFixed(2),
    paymentCount: row.payments.length,
    acknowledgedUnpaidCount: row.acknowledgedUnpaidCount,
    acknowledgedUnpaidOrderIds: ackIds,
    note: row.note,
    settledAt: row.settledAt.toISOString(),
    resolutions: row.shortageResolutions.map((r) => ({
      id: r.id,
      resolutionType: r.resolutionType,
      amount: r.amount.toFixed(2),
      note: r.note,
      resolvedBy: { id: r.resolvedBy.admin_id, name: r.resolvedBy.name },
      resolvedAt: r.resolvedAt.toISOString(),
    })),
  };
}

@Injectable()
export class SettlementsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly liveEvents: LiveEventsService,
  ) {}

  async getSummary(dateStr?: string) {
    const currentDate = parseBusinessDate(getBusinessDateString());
    const targetDate = parseBusinessDate(dateStr);

    const [waiters, orders, settlements, openShortages] = await Promise.all([
      this.prisma.admin.findMany({
        where: { role: AdminRole.waiter },
        orderBy: [{ is_active: 'desc' }, { name: 'asc' }],
        select: { admin_id: true, name: true, email: true, is_active: true },
      }),
      this.prisma.order.findMany({
        where: {
          OR: [
            { businessDate: targetDate },
            {
              orderStatus: { not: OrderStatus.voided },
              paymentStatus: { in: [PaymentStatus.unpaid, PaymentStatus.partial] },
            },
            {
              payments: {
                some: {
                  collectedBy: PaymentCollector.waiter,
                  settlementId: null,
                  reversedAt: null,
                },
              },
            },
          ],
        },
        include: {
          table: { select: { name: true } },
          payments: { where: { reversedAt: null } },
        },
      }),
      this.prisma.waiterSettlement.findMany({
        where: { businessDate: targetDate },
        orderBy: { settledAt: 'desc' },
        include: CLEAN_SETTLEMENT_INCLUDE,
      }),
      this.prisma.waiterSettlement.findMany({
        where: { shortageStatus: ShortageStatus.open },
        orderBy: { settledAt: 'asc' },
        include: CLEAN_SETTLEMENT_INCLUDE,
      }),
    ]);

    const openShortageByWaiter = new Map<number, Prisma.Decimal>();
    for (const s of openShortages) {
      const rem = Prisma.Decimal.max(
        new Prisma.Decimal(0),
        s.expectedAmount.sub(s.submittedAmount).sub(s.resolvedAmount),
      );
      openShortageByWaiter.set(
        s.waiterId,
        (openShortageByWaiter.get(s.waiterId) ?? new Prisma.Decimal(0)).add(rem),
      );
    }

    const targetDateStr = formatBusinessDate(targetDate);

    const waiterSummaries = waiters.map((w) => {
      const wOrders = orders.filter((o) => o.waiterId === w.admin_id);
      const dayOrders = wOrders.filter(
        (o) => formatBusinessDate(o.businessDate) === targetDateStr,
      );

      let unsettledPaymentCount = 0;
      let unsettledWaiterCollected = new Prisma.Decimal(0);
      let directToCashier = new Prisma.Decimal(0);
      let voidedCount = 0;
      let voidedAmount = new Prisma.Decimal(0);

      for (const o of wOrders) {
        const isDayOrder = formatBusinessDate(o.businessDate) === targetDateStr;
        if (isDayOrder && o.orderStatus === OrderStatus.voided) {
          voidedCount += 1;
          voidedAmount = voidedAmount.add(o.totalAmount);
        }
        for (const p of o.payments) {
          if (
            p.collectedBy === PaymentCollector.waiter &&
            p.settlementId === null
          ) {
            unsettledPaymentCount += 1;
            unsettledWaiterCollected = unsettledWaiterCollected.add(p.amount);
          } else if (isDayOrder && p.collectedBy === PaymentCollector.cashier) {
            directToCashier = directToCashier.add(p.amount);
          }
        }
      }

      const unpaidOrders = wOrders
        .filter(
          (o) =>
            o.orderStatus !== OrderStatus.voided &&
            (o.paymentStatus === PaymentStatus.unpaid ||
              o.paymentStatus === PaymentStatus.partial),
        )
        .map((o) => {
          const balance = Prisma.Decimal.max(
            new Prisma.Decimal(0),
            o.totalAmount.sub(o.paidAmount),
          );
          const ageDays = diffBusinessDays(o.businessDate, currentDate);
          return {
            id: o.id,
            orderNumber: o.orderNumber,
            businessDate: formatBusinessDate(o.businessDate),
            isCarryover: ageDays > 0,
            ageDays,
            tableName: o.table?.name ?? null,
            paymentStatus: o.paymentStatus,
            orderStatus: o.orderStatus,
            totalAmount: o.totalAmount.toFixed(2),
            paidAmount: o.paidAmount.toFixed(2),
            balanceDue: balance.toFixed(2),
          };
        });

      const unpaidTotal = unpaidOrders.reduce(
        (sum, u) => sum.add(u.balanceDue),
        new Prisma.Decimal(0),
      );

      return {
        waiter: {
          id: w.admin_id,
          name: w.name,
          email: w.email,
          isActive: w.is_active,
        },
        ordersCount: dayOrders.length,
        unsettledPaymentCount,
        unsettledWaiterCollectedAmount: unsettledWaiterCollected.toFixed(2),
        directToCashierAmount: directToCashier.toFixed(2),
        voidedCount,
        voidedAmount: voidedAmount.toFixed(2),
        unpaidCount: unpaidOrders.length,
        unpaidTotal: unpaidTotal.toFixed(2),
        openShortageBalance: (
          openShortageByWaiter.get(w.admin_id) ?? new Prisma.Decimal(0)
        ).toFixed(2),
        unpaidOrders,
      };
    });

    return {
      businessDate: targetDateStr,
      currentBusinessDate: formatBusinessDate(currentDate),
      waiters: waiterSummaries,
      settlements: settlements.map(serializeSettlement),
      openShortages: openShortages.map(serializeSettlement),
    };
  }

  async createSettlement(dto: CreateSettlementDto, actorId: number) {
    const businessDate = parseBusinessDate(dto.businessDate);
    let submittedAmount: Prisma.Decimal;
    try {
      submittedAmount = new Prisma.Decimal(dto.submittedAmount);
    } catch {
      throw new BadRequestException('Invalid submitted amount.');
    }
    if (!submittedAmount.isFinite() || submittedAmount.lt(0)) {
      throw new BadRequestException('Submitted amount cannot be negative.');
    }

    const created = await this.prisma.$transaction(async (tx) => {
      const waiter = await tx.admin.findUnique({
        where: { admin_id: dto.waiterId },
        select: { admin_id: true, role: true, name: true },
      });
      if (!waiter || waiter.role !== AdminRole.waiter) {
        throw new NotFoundException('Waiter account not found.');
      }

      const [unsettledPayments, unpaidOrders] = await Promise.all([
        tx.orderPayment.findMany({
          where: {
            collectedBy: PaymentCollector.waiter,
            settlementId: null,
            reversedAt: null,
            order: { waiterId: dto.waiterId },
          },
          select: { id: true, amount: true, orderId: true },
        }),
        tx.order.findMany({
          where: {
            waiterId: dto.waiterId,
            orderStatus: { not: OrderStatus.voided },
            paymentStatus: { in: [PaymentStatus.unpaid, PaymentStatus.partial] },
          },
          select: { id: true },
        }),
      ]);

      if (unsettledPayments.length === 0) {
        throw new ConflictException(
          'No unsettled waiter-collected payments to settle.',
        );
      }

      if (unpaidOrders.length > 0 && !dto.acknowledgeUnpaidOrders) {
        throw new BadRequestException(
          'You must review and acknowledge this waiter’s unpaid and partial orders before confirming settlement.',
        );
      }

      const expectedAmount = unsettledPayments.reduce(
        (sum, p) => sum.add(p.amount),
        new Prisma.Decimal(0),
      );
      const variance = submittedAmount.sub(expectedAmount);
      const shortageStatus = variance.lt(0)
        ? ShortageStatus.open
        : ShortageStatus.none;

      const settlement = await tx.waiterSettlement.create({
        data: {
          businessDate,
          waiterId: dto.waiterId,
          settledById: actorId,
          expectedAmount,
          submittedAmount,
          variance,
          shortageStatus,
          resolvedAmount: new Prisma.Decimal(0),
          acknowledgedUnpaidCount: unpaidOrders.length,
          acknowledgedUnpaidOrderIds: unpaidOrders.map((o) => o.id),
          note: dto.note?.trim() || null,
        },
      });

      const paymentIds = unsettledPayments.map((p) => p.id);
      const updateResult = await tx.orderPayment.updateMany({
        where: {
          id: { in: paymentIds },
          settlementId: null,
          reversedAt: null,
        },
        data: { settlementId: settlement.id },
      });

      if (updateResult.count !== paymentIds.length) {
        throw new ConflictException(
          'Some payments were already settled or reversed by another request. Please refresh and try again.',
        );
      }

      await tx.auditLog.create({
        data: {
          admin_id: actorId,
          action: 'create_settlement',
          entity: 'WaiterSettlement',
          entity_id: settlement.id,
          diff: {
            waiterId: dto.waiterId,
            paymentCount: paymentIds.length,
            expectedAmount: expectedAmount.toFixed(2),
            submittedAmount: submittedAmount.toFixed(2),
            variance: variance.toFixed(2),
            acknowledgedUnpaidCount: unpaidOrders.length,
          },
        },
      });

      const settlementRow = await tx.waiterSettlement.findUniqueOrThrow({
        where: { id: settlement.id },
        include: CLEAN_SETTLEMENT_INCLUDE,
      });
      return { settlement: settlementRow, unsettledPayments };
    });

    const serialized = serializeSettlement(created.settlement);
    for (const payment of created.unsettledPayments) {
      this.liveEvents.publish({
        type: 'payment',
        orderId: payment.orderId,
        paymentId: payment.id,
        waiterId: dto.waiterId,
      });
    }
    return serialized;
  }

  async resolveShortage(
    settlementId: string,
    dto: ResolveShortageDto,
    actorId: number,
  ) {
    let amount: Prisma.Decimal;
    try {
      amount = new Prisma.Decimal(dto.amount);
    } catch {
      throw new BadRequestException('Invalid resolution amount.');
    }
    if (!amount.isFinite() || amount.lte(0)) {
      throw new BadRequestException(
        'Resolution amount must be greater than 0.',
      );
    }
    const note = dto.note.trim();
    if (!note) {
      throw new BadRequestException('A note is required to resolve a shortage.');
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const settlement = await tx.waiterSettlement.findUnique({
        where: { id: settlementId },
      });
      if (!settlement) {
        throw new NotFoundException('Settlement not found.');
      }
      if (settlement.shortageStatus !== ShortageStatus.open) {
        throw new ConflictException('This settlement has no open shortage.');
      }

      const remaining = settlement.expectedAmount
        .sub(settlement.submittedAmount)
        .sub(settlement.resolvedAmount);
      if (amount.gt(remaining)) {
        throw new BadRequestException(
          `Resolution amount exceeds remaining shortage (${remaining.toFixed(2)}).`,
        );
      }

      await tx.shortageResolution.create({
        data: {
          settlementId: settlement.id,
          resolutionType: dto.resolutionType,
          amount,
          note,
          resolvedById: actorId,
        },
      });

      const nextResolved = settlement.resolvedAmount.add(amount);
      const nextRemaining = settlement.expectedAmount
        .sub(settlement.submittedAmount)
        .sub(nextResolved);
      const nextStatus = nextRemaining.lte(0)
        ? ShortageStatus.resolved
        : ShortageStatus.open;

      const next = await tx.waiterSettlement.update({
        where: { id: settlement.id },
        data: {
          resolvedAmount: nextResolved,
          shortageStatus: nextStatus,
        },
        include: CLEAN_SETTLEMENT_INCLUDE,
      });

      await tx.auditLog.create({
        data: {
          admin_id: actorId,
          action: 'resolve_shortage',
          entity: 'WaiterSettlement',
          entity_id: settlement.id,
          diff: {
            resolutionType: dto.resolutionType,
            amount: amount.toFixed(2),
            note,
            nextStatus,
          },
        },
      });

      return next;
    });

    return serializeSettlement(updated);
  }
}
