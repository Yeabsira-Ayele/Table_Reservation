import { applyDecorators } from '@nestjs/common';
import { Type } from 'class-transformer';
import {
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  Length,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';

// HTTPS image link (normally the secure_url returned by POST /admin/uploads/images).
// On PATCH/PUT, null clears the photo and an omitted field leaves it alone.
export const ImageUrl = () =>
  applyDecorators(
    IsOptional(),
    IsUrl({ protocols: ['https'], require_protocol: true }),
    MaxLength(500),
  );

// A field that may be left out, but when present must pass the other validators
// (unlike IsOptional, this does NOT let null through - for non-nullable columns).
export const WhenPresent = () => ValidateIf((_o, value) => value !== undefined);

export const SortOrder = () =>
  applyDecorators(IsOptional(), Type(() => Number), IsInt(), Min(0), Max(1_000_000));

export const RequiredName = (max: number) => applyDecorators(IsString(), Length(1, max));

// Same as RequiredName, but optional on PATCH.
export const OptionalName = (max: number) =>
  applyDecorators(WhenPresent(), IsString(), Length(1, max));

export const Price = () =>
  applyDecorators(
    Type(() => Number),
    IsNumber({ maxDecimalPlaces: 2, allowNaN: false, allowInfinity: false }),
    Min(0),
    Max(99_999_999.99),
  );
