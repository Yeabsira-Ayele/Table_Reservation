import { applyDecorators } from '@nestjs/common';
import { Transform, Type } from 'class-transformer';
import {
  IsDateString,
  IsEmail,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const dateOnly = () => applyDecorators(Matches(DATE_PATTERN), IsDateString());
const whenPresent = () => ValidateIf((_object, value) => value !== undefined);
const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class HotelGuestsQueryDto {
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(100)
  search?: string;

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

export class UpdateHotelGuestDto {
  @whenPresent()
  @Transform(trim)
  @IsString()
  @Length(1, 100)
  name?: string;

  @whenPresent()
  @Transform(trim)
  @Matches(/^\+?[0-9]{7,15}$/)
  phone?: string;

  @IsOptional()
  @Transform(trim)
  @IsEmail()
  @MaxLength(100)
  email?: string | null;
}

export class UpdateHotelGuestDetailsDto {
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(100)
  nationality?: string | null;

  @IsOptional()
  @Transform(({ value }) => (value === '' ? undefined : value))
  @dateOnly()
  dateOfBirth?: string | null;

  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(50)
  passportNumber?: string | null;

  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(255)
  address?: string | null;
}
