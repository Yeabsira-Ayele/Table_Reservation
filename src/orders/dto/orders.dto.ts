import {
  OrderStatus,
  PaymentCollector,
  PaymentMethod,
} from '@prisma/client';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsInt,
  IsNumberString,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

export class OrderItemInputDto {
  @IsInt()
  @Min(1)
  foodItemId!: number;

  @IsInt()
  @Min(1)
  @Max(99)
  quantity!: number;

  @IsOptional()
  @IsString()
  @MaxLength(250)
  note?: string;
}

export class CreateOrderDto {
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  clientOrderKey!: string;

  @IsOptional()
  @IsUUID()
  tableId?: string;

  @IsOptional()
  @IsUUID()
  bookingGroupId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => OrderItemInputDto)
  items!: OrderItemInputDto[];
}

export class AddOrderItemsDto {
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => OrderItemInputDto)
  items!: OrderItemInputDto[];
}

export class UpdateOrderItemDto {
  @IsInt()
  @Min(1)
  @Max(99)
  quantity!: number;

  @IsString()
  @MinLength(3)
  @MaxLength(300)
  reason!: string;
}

export class RemoveOrderItemDto {
  @IsString()
  @MinLength(3)
  @MaxLength(300)
  reason!: string;
}

export class UpdateOrderStatusDto {
  @IsEnum(OrderStatus)
  orderStatus!: OrderStatus;
}

export class RecordPaymentDto {
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  clientPaymentKey!: string;

  @IsNumberString({ no_symbols: false })
  amount!: string;

  @IsEnum(PaymentMethod)
  method!: PaymentMethod;

  @IsEnum(PaymentCollector)
  collectedBy!: PaymentCollector;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  reference?: string;
}

export class ReversePaymentDto {
  @IsString()
  @MinLength(3)
  @MaxLength(300)
  reason!: string;
}

export class VoidOrderDto {
  @IsString()
  @MinLength(3)
  @MaxLength(300)
  reason!: string;
}
