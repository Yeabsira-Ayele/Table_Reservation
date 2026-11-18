import { applyDecorators } from '@nestjs/common';
import { Transform, Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEmail,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Length,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { HotelReservationStatus } from '@prisma/client';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const dateOnly = () => applyDecorators(Matches(DATE_PATTERN), IsDateString());
const whenPresent = () => ValidateIf((_object, value) => value !== undefined);
const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class HotelBookingCustomerDto {
  @Transform(trim)
  @IsString()
  @Matches(/^\+?[0-9]{7,15}$/)
  phone: string;

  @Transform(trim)
  @IsString()
  @Length(1, 100)
  name: string;

  @IsOptional()
  @Transform(trim)
  @IsEmail()
  @MaxLength(100)
  email?: string | null;
}

export class CreateHotelBookingDto {
  @ValidateNested()
  @Type(() => HotelBookingCustomerDto)
  customer: HotelBookingCustomerDto;

  @dateOnly()
  checkInDate: string;

  @dateOnly()
  checkOutDate: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  adults: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  children?: number;

  @IsArray()
  @ArrayNotEmpty()
  @ArrayUnique()
  @IsUUID('all', { each: true })
  roomIds: string[];

  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(2000)
  specialRequests?: string | null;

  @IsOptional()
  @IsEnum(HotelReservationStatus)
  status?: HotelReservationStatus;
}

export class UpdateHotelBookingDto {
  @whenPresent()
  @dateOnly()
  checkInDate?: string;

  @whenPresent()
  @dateOnly()
  checkOutDate?: string;

  @whenPresent()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  adults?: number;

  @whenPresent()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  children?: number;

  @whenPresent()
  @IsArray()
  @ArrayNotEmpty()
  @ArrayUnique()
  @IsUUID('all', { each: true })
  roomIds?: string[];

  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(2000)
  specialRequests?: string | null;
}

export class UpdateHotelBookingStatusDto {
  @IsEnum(HotelReservationStatus)
  status: HotelReservationStatus;
}

export class HotelBookingGuestDto {
  @IsUUID('all')
  guestId: string;

  @IsBoolean()
  isLeadGuest: boolean;
}

export class SetHotelBookingGuestsDto {
  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => HotelBookingGuestDto)
  guests: HotelBookingGuestDto[];
}

export class HotelBookingsQueryDto {
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(100)
  search?: string;

  @IsOptional()
  @IsEnum(HotelReservationStatus)
  status?: HotelReservationStatus;

  @IsOptional()
  @dateOnly()
  checkInFrom?: string;

  @IsOptional()
  @dateOnly()
  checkInTo?: string;

  @IsOptional()
  @dateOnly()
  checkOutFrom?: string;

  @IsOptional()
  @dateOnly()
  checkOutTo?: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  skip = 0;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  take = 50;
}

export class PublicHotelAvailabilityDto {
  @dateOnly()
  checkIn: string;

  @dateOnly()
  checkOut: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  adults: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  children?: number;

  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsUUID('all', { each: true })
  amenityIds?: string[];
}

export class CreatePublicHotelBookingDto {
  @IsUUID('all')
  roomTypeId: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  roomCount = 1;

  @dateOnly()
  checkInDate: string;

  @dateOnly()
  checkOutDate: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  adults: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  children?: number;

  @ValidateNested()
  @Type(() => HotelBookingCustomerDto)
  customer: HotelBookingCustomerDto;

  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(2000)
  specialRequests?: string | null;
}

export class PublicHotelBookingIdentityDto {
  @Transform(trim)
  @IsString()
  @Length(1, 255)
  bookingReference: string;

  @Transform(trim)
  @IsString()
  @Matches(/^\+?[0-9]{7,15}$/)
  phone: string;
}
