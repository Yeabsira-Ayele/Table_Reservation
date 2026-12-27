import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  AdminRole,
  ItemCategory,
  OrderStatus,
  PaymentStatus,
  Prisma,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { LiveEventsService } from '../live-events/live-events.service.js';
import {
  diffBusinessDays,
  formatBusinessDate,
  getBusinessDateString,
  parseBusinessDate,
} from './business-date.js';
import {
  AddOrderItemsDto,
  CreateOrderDto,
  OrderItemInputDto,
  RecordPaymentDto,
  RemoveOrderItemDto,
  ReversePaymentDto,
  UpdateOrderItemDto,
  VoidOrderDto,
} from './dto/orders.dto.js';

export type OrderActor = { id: number; role: AdminRole };

const ORDER_INCLUDE = {
  waiter: {
    select: { admin_id: true, name: true, email: true, role: true },
  },
  table: {
    select: { id: true, name: true, typeKey: true },
  },
  items: {
    orderBy: { createdAt: 'asc' as const },
    include: {
      removedBy: { select: { admin_id: true, name: true } },
    },
  },
  payments: {
    orderBy: { recordedAt: 'asc' as const },
    include: {
      recordedBy: { select: { admin_id: true, name: true } },
      reversedBy: { select: { admin_id: true, name: true } },
    },
  },
  voidRecord: {
    include: {
      voidedBy: { select: { admin_id: true, name: true } },
    },
  },
} as const;

type OrderWithRelations = Prisma.OrderGetPayload<{
  include: typeof ORDER_INCLUDE;
}>;

export function serializeOrder(order: OrderWithRelations, today: Date) {
  const businessDateStr = formatBusinessDate(order.businessDate);
  const ageDays = diffBusinessDays(order.businessDate, today);
  const balanceDue = Prisma.Decimal.max(
    new Prisma.Decimal(0),
    order.totalAmount.sub(order.paidAmount),
  );
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    clientOrderKey: order.clientOrderKey,
    businessDate: businessDateStr,
    isCarryover:
      ageDays > 0 &&
      order.orderStatus !== OrderStatus.voided &&
      order.paymentStatus !== PaymentStatus.paid,
    ageDays,
    waiter: {
      id: order.waiter.admin_id,
      name: order.waiter.name,
      email: order.waiter.email,
      role: order.waiter.role,
    },
    table: order.table
      ? {
          id: order.table.id,
          name: order.table.name,
          typeKey: order.table.typeKey,
        }
      : null,
    bookingGroupId: order.bookingGroupId,
    notes: order.notes,
    orderStatus: order.orderStatus,
    paymentStatus: order.paymentStatus,
    totalAmount: order.totalAmount.toFixed(2),
    paidAmount: order.paidAmount.toFixed(2),
    balanceDue: balanceDue.toFixed(2),
    servedAt: order.servedAt ? order.servedAt.toISOString() : null,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
    items: order.items.map((item) => ({
      id: item.id,
      foodItemId: item.foodItemId,
      name: item.nameSnapshot,
      unitPrice: item.unitPriceSnapshot.toFixed(2),
      quantity: item.quantity,
      lineTotal: item.unitPriceSnapshot.mul(item.quantity).toFixed(2),
      note: item.note,
      removedAt: item.removedAt ? item.removedAt.toISOString() : null,
      removedBy: item.removedBy
        ? { id: item.removedBy.admin_id, name: item.removedBy.name }
        : null,
      removalReason: item.removalReason,
    })),
    payments: order.payments.map((p) => ({
      id: p.id,
      clientPaymentKey: p.clientPaymentKey,
      amount: p.amount.toFixed(2),
      method: p.method,
      collectedBy: p.collectedBy,
      reference: p.reference,
      recordedAt: p.recordedAt.toISOString(),
      recordedBy: { id: p.recordedBy.admin_id, name: p.recordedBy.name },
      settlementId: p.settlementId,
      reversedAt: p.reversedAt ? p.reversedAt.toISOString() : null,
      reversedBy: p.reversedBy
        ? { id: p.reversedBy.admin_id, name: p.reversedBy.name }
        : null,
      reversalReason: p.reversalReason,
    })),
    voidRecord: order.voidRecord
      ? {
          id: order.voidRecord.id,
          reason: order.voidRecord.reason,
          hadPayments: order.voidRecord.hadPayments,
          voidedAmount: order.voidRecord.voidedAmount.toFixed(2),
          voidedPaidAmount: order.voidRecord.voidedPaidAmount.toFixed(2),
          voidedAt: order.voidRecord.voidedAt.toISOString(),
          voidedBy: {
            id: order.voidRecord.voidedBy.admin_id,
            name: order.voidRecord.voidedBy.name,
          },
        }
      : null,
  };
}

function computePaymentStatus(
  totalAmount: Prisma.Decimal,
  paidAmount: Prisma.Decimal,
): PaymentStatus {
  if (paidAmount.lte(0)) return PaymentStatus.unpaid;
  if (paidAmount.gte(totalAmount)) return PaymentStatus.paid;
  return PaymentStatus.partial;
}

function isOwnerOrAdmin(role: AdminRole): boolean {
  return role === AdminRole.owner || role === AdminRole.admin;
}

function isCashierOrAbove(role: AdminRole): boolean {
  return (
    role === AdminRole.cashier ||
    role === AdminRole.admin ||
    role === AdminRole.owner
  );
}

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly liveEvents: LiveEventsService,
  ) {}

  private publishOrder(order: ReturnType<typeof serializeOrder>) {
    this.liveEvents.publish({
      type: 'order',
      orderId: order.id,
      waiterId: order.waiter.id,
    });
  }

  async listTables() {
    const items = await this.prisma.item.findMany({
      where: {
        category: {
          in: [ItemCategory.SEATING, ItemCategory.COMPOUND_SEATING],
        },
        retiredAt: null,
      },
      orderBy: { name: 'asc' },
      select: {
        id: true,
        name: true,
        typeKey: true,
        category: true,
        status: true,
      },
    });
    return items;
  }

  private async resolveAvailableMenuItems(
    tx: Prisma.TransactionClient,
    inputs: OrderItemInputDto[],
  ) {
    const ids = [...new Set(inputs.map((i) => i.foodItemId))];
    const rows = await tx.foodItem.findMany({
      where: { food_id: { in: ids }, is_available: true },
      select: { food_id: true, name: true, price: true },
    });
    const byId = new Map(rows.map((r) => [r.food_id, r]));
    for (const item of inputs) {
      if (!byId.has(item.foodItemId)) {
        throw new BadRequestException(
          `Menu item #${item.foodItemId} is unavailable or does not exist.`,
        );
      }
    }
    return byId;
  }

  private async recalculateOrderTotals(
    tx: Prisma.TransactionClient,
    orderId: string,
  ) {
    const [activeItems, activePayments] = await Promise.all([
      tx.orderItem.findMany({
        where: { orderId, removedAt: null },
        select: { unitPriceSnapshot: true, quantity: true },
      }),
      tx.orderPayment.findMany({
        where: { orderId, reversedAt: null },
        select: { amount: true },
      }),
    ]);

    const totalAmount = activeItems.reduce(
      (sum, item) => sum.add(item.unitPriceSnapshot.mul(item.quantity)),
      new Prisma.Decimal(0),
    );
    const paidAmount = activePayments.reduce(
      (sum, p) => sum.add(p.amount),
      new Prisma.Decimal(0),
    );
    const paymentStatus = computePaymentStatus(totalAmount, paidAmount);

    return tx.order.update({
      where: { id: orderId },
      data: { totalAmount, paidAmount, paymentStatus },
      include: ORDER_INCLUDE,
    });
  }

  async create(dto: CreateOrderDto, actor: OrderActor) {
    const today = parseBusinessDate(getBusinessDateString());

    const existing = await this.prisma.order.findUnique({
      where: { clientOrderKey: dto.clientOrderKey },
      include: ORDER_INCLUDE,
    });
    if (existing) {
      if (actor.role === AdminRole.waiter && existing.waiterId !== actor.id) {
        throw new ForbiddenException('Order key belongs to another waiter.');
      }
      return serializeOrder(existing, today);
    }

    try {
      const created = await this.prisma.$transaction(async (tx) => {
        if (dto.tableId) {
          const table = await tx.item.findUnique({
            where: { id: dto.tableId },
            select: { id: true, retiredAt: true },
          });
          if (!table || table.retiredAt) {
            throw new BadRequestException('Selected table is not available.');
          }
        }

        const menuById = await this.resolveAvailableMenuItems(tx, dto.items);
        const totalAmount = dto.items.reduce((sum, input) => {
          const menu = menuById.get(input.foodItemId)!;
          return sum.add(menu.price.mul(input.quantity));
        }, new Prisma.Decimal(0));

        const order = await tx.order.create({
          data: {
            clientOrderKey: dto.clientOrderKey,
            businessDate: today,
            waiterId: actor.id,
            tableId: dto.tableId ?? null,
            bookingGroupId: dto.bookingGroupId ?? null,
            notes: dto.notes?.trim() || null,
            orderStatus: OrderStatus.open,
            paymentStatus: PaymentStatus.unpaid,
            totalAmount,
            paidAmount: new Prisma.Decimal(0),
            items: {
              create: dto.items.map((input) => {
                const menu = menuById.get(input.foodItemId)!;
                return {
                  foodItemId: menu.food_id,
                  nameSnapshot: menu.name,
                  unitPriceSnapshot: menu.price,
                  quantity: input.quantity,
                  note: input.note?.trim() || null,
                };
              }),
            },
          },
          include: ORDER_INCLUDE,
        });

        await tx.auditLog.create({
          data: {
            admin_id: actor.id,
            action: 'create_order',
            entity: 'Order',
            entity_id: order.id,
            diff: {
              orderNumber: order.orderNumber,
              totalAmount: order.totalAmount.toFixed(2),
              itemCount: order.items.length,
            },
          },
        });
        return order;
      });
      const serialized = serializeOrder(created, today);
      this.liveEvents.publish({
        type: 'order',
        orderId: serialized.id,
        waiterId: serialized.waiter.id,
      });
      return serialized;
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === 'P2002'
      ) {
        const raced = await this.prisma.order.findUnique({
          where: { clientOrderKey: dto.clientOrderKey },
          include: ORDER_INCLUDE,
        });
        if (raced) {
          if (actor.role === AdminRole.waiter && raced.waiterId !== actor.id) {
            throw new ForbiddenException('Order key belongs to another waiter.');
          }
          return serializeOrder(raced, today);
        }
      }
      throw err;
    }
  }

  async listForWaiter(
    actor: OrderActor,
    params: { businessDate?: string; includeUnpaid?: boolean },
  ) {
    const currentDate = parseBusinessDate(getBusinessDateString());
    const targetDate = parseBusinessDate(params.businessDate);

    const where: Prisma.OrderWhereInput = params.includeUnpaid
      ? {
          waiterId: actor.id,
          OR: [
            { businessDate: targetDate },
            {
              orderStatus: { not: OrderStatus.voided },
              paymentStatus: { in: [PaymentStatus.unpaid, PaymentStatus.partial] },
            },
          ],
        }
      : {
          waiterId: actor.id,
          businessDate: targetDate,
        };

    const orders = await this.prisma.order.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }],
      include: ORDER_INCLUDE,
    });

    return {
      businessDate: formatBusinessDate(targetDate),
      currentBusinessDate: formatBusinessDate(currentDate),
      orders: orders.map((o) => serializeOrder(o, currentDate)),
    };
  }

  async listForCashier(params: {
    businessDate?: string;
    waiterId?: number;
    orderStatus?: OrderStatus;
    paymentStatus?: PaymentStatus;
    unpaidCarryover?: boolean;
  }) {
    const currentDate = parseBusinessDate(getBusinessDateString());
    const targetDate = parseBusinessDate(params.businessDate);

    const baseFilter: Prisma.OrderWhereInput = {};
    if (params.waiterId) baseFilter.waiterId = params.waiterId;
    if (params.orderStatus) baseFilter.orderStatus = params.orderStatus;
    if (params.paymentStatus) baseFilter.paymentStatus = params.paymentStatus;

    const where: Prisma.OrderWhereInput = params.unpaidCarryover
      ? {
          AND: [
            baseFilter,
            {
              OR: [
                { businessDate: targetDate },
                {
                  orderStatus: { not: OrderStatus.voided },
                  paymentStatus: {
                    in: [PaymentStatus.unpaid, PaymentStatus.partial],
                  },
                },
              ],
            },
          ],
        }
      : { ...baseFilter, businessDate: targetDate };

    const [orders, carryoverUnpaidCount] = await Promise.all([
      this.prisma.order.findMany({
        where,
        orderBy: [{ businessDate: 'asc' }, { createdAt: 'desc' }],
        include: ORDER_INCLUDE,
      }),
      this.prisma.order.count({
        where: {
          businessDate: { lt: currentDate },
          orderStatus: { not: OrderStatus.voided },
          paymentStatus: { in: [PaymentStatus.unpaid, PaymentStatus.partial] },
        },
      }),
    ]);

    return {
      businessDate: formatBusinessDate(targetDate),
      currentBusinessDate: formatBusinessDate(currentDate),
      carryoverUnpaidCount,
      orders: orders.map((o) => serializeOrder(o, currentDate)),
    };
  }

  async findOne(orderId: string, actor: OrderActor) {
    const today = parseBusinessDate(getBusinessDateString());
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: ORDER_INCLUDE,
    });
    if (!order) {
      throw new NotFoundException('Order not found.');
    }
    if (actor.role === AdminRole.waiter && order.waiterId !== actor.id) {
      throw new ForbiddenException('You can only view your own orders.');
    }
    return serializeOrder(order, today);
  }

  async addItems(orderId: string, dto: AddOrderItemsDto, actor: OrderActor) {
    const today = parseBusinessDate(getBusinessDateString());
    const updated = await this.prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: orderId },
        select: { id: true, waiterId: true, orderStatus: true, paymentStatus: true },
      });
      if (!order) {
        throw new NotFoundException('Order not found.');
      }
      if (actor.role === AdminRole.waiter && order.waiterId !== actor.id) {
        throw new ForbiddenException('You can only update your own orders.');
      }
      if (order.orderStatus === OrderStatus.voided) {
        throw new ConflictException('Cannot add items to a voided order.');
      }

      const menuById = await this.resolveAvailableMenuItems(tx, dto.items);
      await tx.orderItem.createMany({
        data: dto.items.map((input) => {
          const menu = menuById.get(input.foodItemId)!;
          return {
            orderId: order.id,
            foodItemId: menu.food_id,
            nameSnapshot: menu.name,
            unitPriceSnapshot: menu.price,
            quantity: input.quantity,
            note: input.note?.trim() || null,
          };
        }),
      });

      const recalculated = await this.recalculateOrderTotals(tx, order.id);
      await tx.auditLog.create({
        data: {
          admin_id: actor.id,
          action: 'add_order_items',
          entity: 'Order',
          entity_id: order.id,
          diff: {
            addedCount: dto.items.length,
            previousPaymentStatus: order.paymentStatus,
            nextPaymentStatus: recalculated.paymentStatus,
            nextTotalAmount: recalculated.totalAmount.toFixed(2),
          },
        },
      });
      return recalculated;
    });

    const serialized = serializeOrder(updated, today);
    this.publishOrder(serialized);
    return serialized;
  }

  private assertCanModifyOrderItem(
    order: {
      waiterId: number;
      orderStatus: OrderStatus;
      paymentStatus: PaymentStatus;
      paidAmount: Prisma.Decimal;
    },
    actor: OrderActor,
  ) {
    if (order.orderStatus === OrderStatus.voided) {
      throw new ConflictException('Cannot modify items on a voided order.');
    }
    if (
      order.paymentStatus !== PaymentStatus.unpaid ||
      order.paidAmount.gt(0)
    ) {
      throw new ConflictException(
        'Cannot change or remove items after payment has been recorded.',
      );
    }
    if (actor.role === AdminRole.waiter) {
      if (order.waiterId !== actor.id) {
        throw new ForbiddenException('You can only edit your own orders.');
      }
      if (order.orderStatus !== OrderStatus.open) {
        throw new ForbiddenException(
          'After an order is served, only a cashier, admin, or owner can edit items.',
        );
      }
      return;
    }
    if (!isCashierOrAbove(actor.role)) {
      throw new ForbiddenException('Not allowed to edit order items.');
    }
  }

  async updateItemQuantity(
    orderId: string,
    itemId: string,
    dto: UpdateOrderItemDto,
    actor: OrderActor,
  ) {
    const today = parseBusinessDate(getBusinessDateString());
    const reason = dto.reason.trim();
    if (!reason) {
      throw new BadRequestException('A reason is required to change item quantity.');
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: orderId },
        select: {
          id: true,
          waiterId: true,
          orderStatus: true,
          paymentStatus: true,
          paidAmount: true,
        },
      });
      if (!order) throw new NotFoundException('Order not found.');
      this.assertCanModifyOrderItem(order, actor);

      const item = await tx.orderItem.findFirst({
        where: { id: itemId, orderId, removedAt: null },
      });
      if (!item) throw new NotFoundException('Active order item not found.');

      await tx.orderItem.update({
        where: { id: item.id },
        data: { quantity: dto.quantity },
      });

      const recalculated = await this.recalculateOrderTotals(tx, order.id);
      await tx.auditLog.create({
        data: {
          admin_id: actor.id,
          action: 'update_order_item_quantity',
          entity: 'OrderItem',
          entity_id: item.id,
          diff: {
            orderId: order.id,
            itemName: item.nameSnapshot,
            previousQuantity: item.quantity,
            nextQuantity: dto.quantity,
            reason,
          },
        },
      });
      return recalculated;
    });

    const serialized = serializeOrder(updated, today);
    this.publishOrder(serialized);
    return serialized;
  }

  async removeItem(
    orderId: string,
    itemId: string,
    dto: RemoveOrderItemDto,
    actor: OrderActor,
  ) {
    const today = parseBusinessDate(getBusinessDateString());
    const reason = dto.reason.trim();
    if (!reason) {
      throw new BadRequestException('A reason is required to remove an item.');
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: orderId },
        select: {
          id: true,
          waiterId: true,
          orderStatus: true,
          paymentStatus: true,
          paidAmount: true,
        },
      });
      if (!order) throw new NotFoundException('Order not found.');
      this.assertCanModifyOrderItem(order, actor);

      const activeItems = await tx.orderItem.findMany({
        where: { orderId, removedAt: null },
      });
      const target = activeItems.find((i) => i.id === itemId);
      if (!target) throw new NotFoundException('Active order item not found.');
      if (activeItems.length <= 1) {
        throw new ConflictException(
          'Cannot remove the last item. Void the order instead.',
        );
      }

      await tx.orderItem.update({
        where: { id: target.id },
        data: {
          removedAt: new Date(),
          removedById: actor.id,
          removalReason: reason,
        },
      });

      const recalculated = await this.recalculateOrderTotals(tx, order.id);
      await tx.auditLog.create({
        data: {
          admin_id: actor.id,
          action: 'remove_order_item',
          entity: 'OrderItem',
          entity_id: target.id,
          diff: {
            orderId: order.id,
            itemName: target.nameSnapshot,
            quantity: target.quantity,
            unitPrice: target.unitPriceSnapshot.toFixed(2),
            reason,
          },
        },
      });
      return recalculated;
    });

    const serialized = serializeOrder(updated, today);
    this.publishOrder(serialized);
    return serialized;
  }

  async markServed(orderId: string, actor: OrderActor) {
    const today = parseBusinessDate(getBusinessDateString());
    const updated = await this.prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: orderId },
        select: { id: true, orderStatus: true },
      });
      if (!order) throw new NotFoundException('Order not found.');
      if (order.orderStatus === OrderStatus.voided) {
        throw new ConflictException('Cannot mark a voided order as served.');
      }

      const next = await tx.order.update({
        where: { id: order.id },
        data: {
          orderStatus: OrderStatus.served,
          servedAt: new Date(),
        },
        include: ORDER_INCLUDE,
      });

      await tx.auditLog.create({
        data: {
          admin_id: actor.id,
          action: 'mark_order_served',
          entity: 'Order',
          entity_id: order.id,
          diff: { previousStatus: order.orderStatus, nextStatus: 'served' },
        },
      });
      return next;
    });
    const serialized = serializeOrder(updated, today);
    this.publishOrder(serialized);
    return serialized;
  }

  async recordPayment(
    orderId: string,
    dto: RecordPaymentDto,
    actor: OrderActor,
  ) {
    const today = parseBusinessDate(getBusinessDateString());
    let amount: Prisma.Decimal;
    try {
      amount = new Prisma.Decimal(dto.amount);
    } catch {
      throw new BadRequestException('Invalid payment amount.');
    }
    if (!amount.isFinite() || amount.lte(0)) {
      throw new BadRequestException('Payment amount must be greater than 0.');
    }

    const existingPayment = await this.prisma.orderPayment.findUnique({
      where: { clientPaymentKey: dto.clientPaymentKey },
      select: { id: true, orderId: true, amount: true },
    });
    if (existingPayment) {
      if (existingPayment.orderId !== orderId) {
        throw new ConflictException('Payment key already used on another order.');
      }
      if (!existingPayment.amount.equals(amount)) {
        throw new ConflictException('Payment key already used with a different amount.');
      }
      return this.findOne(orderId, actor);
    }

    try {
      const updated = await this.prisma.$transaction(async (tx) => {
        const order = await tx.order.findUnique({
          where: { id: orderId },
          select: {
            id: true,
            waiterId: true,
            orderStatus: true,
            totalAmount: true,
            paidAmount: true,
          },
        });
        if (!order) throw new NotFoundException('Order not found.');
        if (actor.role === AdminRole.waiter && order.waiterId !== actor.id) {
          throw new ForbiddenException(
            'You can only record payments on your own orders.',
          );
        }
        if (order.orderStatus === OrderStatus.voided) {
          throw new ConflictException(
            'Cannot record payment on a voided order.',
          );
        }

        const remaining = order.totalAmount.sub(order.paidAmount);
        if (amount.gt(remaining)) {
          throw new BadRequestException(
            `Payment amount exceeds balance due (${remaining.toFixed(2)}).`,
          );
        }

        const payment = await tx.orderPayment.create({
          data: {
            clientPaymentKey: dto.clientPaymentKey,
            orderId: order.id,
            amount,
            method: dto.method,
            collectedBy: dto.collectedBy,
            reference: dto.reference?.trim() || null,
            recordedById: actor.id,
          },
        });

        const recalculated = await this.recalculateOrderTotals(tx, order.id);
        await tx.auditLog.create({
          data: {
            admin_id: actor.id,
            action: 'record_order_payment',
            entity: 'OrderPayment',
            entity_id: payment.id,
            diff: {
              orderId: order.id,
              amount: amount.toFixed(2),
              method: dto.method,
              collectedBy: dto.collectedBy,
              nextPaymentStatus: recalculated.paymentStatus,
            },
          },
        });
        return { order: recalculated, paymentId: payment.id };
      }, {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      });
      const serialized = serializeOrder(updated.order, today);
      this.liveEvents.publish({
        type: 'payment',
        orderId: serialized.id,
        paymentId: updated.paymentId,
        waiterId: serialized.waiter.id,
      });
      return serialized;
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === 'P2002'
      ) {
        const raced = await this.prisma.orderPayment.findUnique({
          where: { clientPaymentKey: dto.clientPaymentKey },
          select: { id: true, orderId: true, amount: true },
        });
        if (!raced) throw err;
        if (raced.orderId !== orderId) {
          throw new ConflictException('Payment key already used on another order.');
        }
        if (!raced.amount.equals(amount)) {
          throw new ConflictException('Payment key already used with a different amount.');
        }
        return this.findOne(orderId, actor);
      }
      throw err;
    }
  }

  async reversePayment(
    orderId: string,
    paymentId: string,
    dto: ReversePaymentDto,
    actor: OrderActor,
  ) {
    if (!isOwnerOrAdmin(actor.role)) {
      throw new ForbiddenException(
        'Only an owner or admin can reverse a payment.',
      );
    }
    const today = parseBusinessDate(getBusinessDateString());
    const reason = dto.reason.trim();
    if (!reason) {
      throw new BadRequestException('A reason is required to reverse a payment.');
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const payment = await tx.orderPayment.findFirst({
        where: { id: paymentId, orderId },
      });
      if (!payment) throw new NotFoundException('Payment not found.');
      if (payment.reversedAt) {
        throw new ConflictException('Payment is already reversed.');
      }
      if (payment.settlementId) {
        throw new ConflictException(
          'Settled payments cannot be reversed or changed.',
        );
      }

      await tx.orderPayment.update({
        where: { id: payment.id },
        data: {
          reversedAt: new Date(),
          reversedById: actor.id,
          reversalReason: reason,
        },
      });

      const recalculated = await this.recalculateOrderTotals(tx, orderId);
      await tx.auditLog.create({
        data: {
          admin_id: actor.id,
          action: 'reverse_order_payment',
          entity: 'OrderPayment',
          entity_id: payment.id,
          diff: {
            orderId,
            amount: payment.amount.toFixed(2),
            method: payment.method,
            reason,
            nextPaymentStatus: recalculated.paymentStatus,
          },
        },
      });
      return { order: recalculated, paymentId: payment.id };
    });

    const serialized = serializeOrder(updated.order, today);
    this.liveEvents.publish({
      type: 'payment',
      orderId: serialized.id,
      paymentId: updated.paymentId,
      waiterId: serialized.waiter.id,
    });
    this.publishOrder(serialized);
    return serialized;
  }

  async voidOrder(orderId: string, dto: VoidOrderDto, actor: OrderActor) {
    const today = parseBusinessDate(getBusinessDateString());
    const reason = dto.reason.trim();
    if (!reason) {
      throw new BadRequestException('A reason is required to void an order.');
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: orderId },
        include: {
          payments: {
            where: { reversedAt: null },
            select: { id: true, amount: true },
          },
        },
      });
      if (!order) throw new NotFoundException('Order not found.');
      if (order.orderStatus === OrderStatus.voided) {
        throw new ConflictException('Order is already voided.');
      }

      const hasPayments =
        order.payments.length > 0 || order.paidAmount.gt(0);
      if (hasPayments && !isOwnerOrAdmin(actor.role)) {
        throw new ForbiddenException(
          'Only an owner or admin can void an order after payment has been recorded.',
        );
      }
      if (!isCashierOrAbove(actor.role)) {
        throw new ForbiddenException('Only a cashier, admin, or owner can void orders.');
      }

      await tx.orderVoid.create({
        data: {
          orderId: order.id,
          reason,
          hadPayments: hasPayments,
          voidedAmount: order.totalAmount,
          voidedPaidAmount: order.paidAmount,
          voidedById: actor.id,
        },
      });

      const voided = await tx.order.update({
        where: { id: order.id },
        data: { orderStatus: OrderStatus.voided },
        include: ORDER_INCLUDE,
      });

      await tx.auditLog.create({
        data: {
          admin_id: actor.id,
          action: 'void_order',
          entity: 'Order',
          entity_id: order.id,
          diff: {
            reason,
            hadPayments: hasPayments,
            voidedAmount: order.totalAmount.toFixed(2),
            voidedPaidAmount: order.paidAmount.toFixed(2),
          },
        },
      });
      return voided;
    });

    const serialized = serializeOrder(updated, today);
    this.publishOrder(serialized);
    return serialized;
  }
}
