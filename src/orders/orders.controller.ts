import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { AdminRole, OrderStatus, PaymentStatus } from '@prisma/client';
import { AllowedRoles } from '../auth/roles.decorator.js';
import {
  AddOrderItemsDto,
  CreateOrderDto,
  RecordPaymentDto,
  RemoveOrderItemDto,
  ReversePaymentDto,
  UpdateOrderItemDto,
  UpdateOrderStatusDto,
  VoidOrderDto,
} from './dto/orders.dto.js';
import { OrdersService } from './orders.service.js';

type AuthUser = { id: string; role: AdminRole };

@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @AllowedRoles(
    AdminRole.waiter,
    AdminRole.cashier,
    AdminRole.admin,
    AdminRole.owner,
  )
  @Get('tables')
  listTables() {
    return this.orders.listTables();
  }

  @AllowedRoles(
    AdminRole.waiter,
    AdminRole.cashier,
    AdminRole.admin,
    AdminRole.owner,
  )
  @Get('mine')
  listMine(
    @CurrentUser() user: AuthUser,
    @Query('businessDate') businessDate?: string,
    @Query('includeUnpaid') includeUnpaid?: string,
  ) {
    return this.orders.listForWaiter(
      { id: Number(user.id), role: user.role },
      {
        businessDate,
        includeUnpaid: includeUnpaid === 'true',
      },
    );
  }

  @AllowedRoles(AdminRole.cashier, AdminRole.admin, AdminRole.owner)
  @Get()
  listForCashier(
    @Query('businessDate') businessDate?: string,
    @Query('waiterId', new ParseIntPipe({ optional: true })) waiterId?: number,
    @Query('orderStatus') orderStatus?: OrderStatus,
    @Query('paymentStatus') paymentStatus?: PaymentStatus,
    @Query('unpaidCarryover') unpaidCarryover?: string,
  ) {
    return this.orders.listForCashier({
      businessDate,
      waiterId,
      orderStatus,
      paymentStatus,
      unpaidCarryover: unpaidCarryover === 'true',
    });
  }

  @AllowedRoles(
    AdminRole.waiter,
    AdminRole.cashier,
    AdminRole.admin,
    AdminRole.owner,
  )
  @Get(':id')
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.orders.findOne(id, { id: Number(user.id), role: user.role });
  }

  @AllowedRoles(
    AdminRole.waiter,
    AdminRole.cashier,
    AdminRole.admin,
    AdminRole.owner,
  )
  @Post()
  create(@Body() dto: CreateOrderDto, @CurrentUser() user: AuthUser) {
    return this.orders.create(dto, { id: Number(user.id), role: user.role });
  }

  @AllowedRoles(
    AdminRole.waiter,
    AdminRole.cashier,
    AdminRole.admin,
    AdminRole.owner,
  )
  @Post(':id/items')
  addItems(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AddOrderItemsDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.orders.addItems(id, dto, {
      id: Number(user.id),
      role: user.role,
    });
  }

  @AllowedRoles(
    AdminRole.waiter,
    AdminRole.cashier,
    AdminRole.admin,
    AdminRole.owner,
  )
  @Patch(':id/items/:itemId')
  updateItem(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('itemId', ParseUUIDPipe) itemId: string,
    @Body() dto: UpdateOrderItemDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.orders.updateItemQuantity(id, itemId, dto, {
      id: Number(user.id),
      role: user.role,
    });
  }

  @AllowedRoles(
    AdminRole.waiter,
    AdminRole.cashier,
    AdminRole.admin,
    AdminRole.owner,
  )
  @Delete(':id/items/:itemId')
  removeItem(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('itemId', ParseUUIDPipe) itemId: string,
    @Body() dto: RemoveOrderItemDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.orders.removeItem(id, itemId, dto, {
      id: Number(user.id),
      role: user.role,
    });
  }

  @AllowedRoles(AdminRole.cashier, AdminRole.admin, AdminRole.owner)
  @Patch(':id/status')
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateOrderStatusDto,
    @CurrentUser() user: AuthUser,
  ) {
    if (dto.orderStatus !== OrderStatus.served) {
      throw new BadRequestException(
        'Only marking an order as served is allowed here. Use /void to void an order.',
      );
    }
    return this.orders.markServed(id, {
      id: Number(user.id),
      role: user.role,
    });
  }

  @AllowedRoles(
    AdminRole.waiter,
    AdminRole.cashier,
    AdminRole.admin,
    AdminRole.owner,
  )
  @Post(':id/payments')
  recordPayment(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: RecordPaymentDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.orders.recordPayment(id, dto, {
      id: Number(user.id),
      role: user.role,
    });
  }

  @AllowedRoles(AdminRole.owner, AdminRole.admin)
  @Post(':id/payments/:paymentId/reverse')
  reversePayment(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('paymentId', ParseUUIDPipe) paymentId: string,
    @Body() dto: ReversePaymentDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.orders.reversePayment(id, paymentId, dto, {
      id: Number(user.id),
      role: user.role,
    });
  }

  @AllowedRoles(AdminRole.cashier, AdminRole.admin, AdminRole.owner)
  @Post(':id/void')
  voidOrder(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: VoidOrderDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.orders.voidOrder(id, dto, {
      id: Number(user.id),
      role: user.role,
    });
  }
}
