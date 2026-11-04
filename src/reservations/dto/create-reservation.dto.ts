import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsEmail,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Matches,
  Max,
  MaxLength,
  Min,
  IsUUID,
  IsEnum,
} from 'class-validator';
import { BookingMode } from '@prisma/client';

const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

export class CreateReservationDto {
  @IsString()
  @Length(1, 50)
  first_name!: string;

  @IsString()
  @Length(1, 50)
  last_name!: string;

  @Matches(/^\+?[0-9]{7,15}$/, { message: 'phone_number must be 7-15 digits' })
  phone_number!: string;

  @IsOptional()
  @IsEmail()
  @MaxLength(100)
  email?: string;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(10)
  @IsUUID('4', { each: true })
  item_ids!: string[];

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(30)
  party_size!: number;

  @IsOptional()
  @IsEnum(BookingMode)
  mode?: BookingMode;

  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'reservation_date must be YYYY-MM-DD' })
  reservation_date!: string;

  @Matches(TIME_REGEX, { message: 'start_time must be HH:mm' })
  start_time!: string;

  @Matches(TIME_REGEX, { message: 'end_time must be HH:mm' })
  end_time!: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  special_requests?: string;
}
