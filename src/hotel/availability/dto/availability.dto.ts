import { applyDecorators } from '@nestjs/common';
import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
} from 'class-validator';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const validateDateString = () =>
  applyDecorators(Matches(DATE_PATTERN), IsDateString());

export class HotelAvailabilityQueryDto {
  @validateDateString()
  checkIn: string;

  @validateDateString()
  checkOut: string;

  @IsOptional()
  @IsUUID('all')
  roomTypeId?: string;
}

export class HotelAvailabilityCalendarQueryDto {
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/)
  month: string;
}

export class CreateHotelRoomBlockDto {
  @IsUUID('all')
  roomId: string;

  @validateDateString()
  startDate: string;

  @validateDateString()
  endDate: string;

  @IsOptional()
  @IsString()
  reason?: string | null;
}

export class HotelRoomBlocksQueryDto {
  @IsOptional()
  @IsUUID('all')
  roomId?: string;

  @IsOptional()
  @Transform(({ value }) => (value === '' ? undefined : value))
  @validateDateString()
  startDate?: string;

  @IsOptional()
  @Transform(({ value }) => (value === '' ? undefined : value))
  @validateDateString()
  endDate?: string;
}

export class HotelReservationsByDateQueryDto {
  @validateDateString()
  date: string;
}
