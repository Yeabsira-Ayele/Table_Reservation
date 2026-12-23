import { ShortageResolutionType } from '@prisma/client';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNumberString,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateSettlementDto {
  @IsInt()
  @Min(1)
  waiterId!: number;

  @IsOptional()
  @IsString()
  businessDate?: string;

  @IsNumberString({ no_symbols: false })
  submittedAmount!: string;

  @IsOptional()
  @IsBoolean()
  acknowledgeUnpaidOrders?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string;
}

export class ResolveShortageDto {
  @IsEnum(ShortageResolutionType)
  resolutionType!: ShortageResolutionType;

  @IsNumberString({ no_symbols: false })
  amount!: string;

  @IsString()
  @MinLength(3)
  @MaxLength(500)
  note!: string;
}
