import { Type } from 'class-transformer';
import { IsEmail, IsNumber, IsOptional, IsString, Matches, MaxLength, Max, Min } from 'class-validator';
import { ImageUrl, RequiredName } from './common.js';

// PUT semantics: `name` is always required; every other field that is left out keeps
// its current value, and null clears it.
export class UpdateRestaurantProfileDto {
  @RequiredName(100)
  name: string;

  @IsOptional() @IsString() @MaxLength(4000)
  description?: string | null;

  @ImageUrl()
  logo_url?: string | null;

  @ImageUrl()
  photo_url?: string | null;

  @IsOptional() @IsString() @MaxLength(255)
  address?: string | null;

  @IsOptional() @Matches(/^[0-9+()\-.\s]{5,30}$/, { message: 'phone must be a valid phone number' })
  phone?: string | null;

  @IsOptional() @IsEmail() @MaxLength(100)
  email?: string | null;

  @IsOptional() @Type(() => Number) @IsNumber({ allowNaN: false, allowInfinity: false }) @Min(-90) @Max(90)
  latitude?: number | null;

  @IsOptional() @Type(() => Number) @IsNumber({ allowNaN: false, allowInfinity: false }) @Min(-180) @Max(180)
  longitude?: number | null;
}
