import { Type } from 'class-transformer';
import { IsBoolean, IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { ImageUrl, OptionalName, Price, RequiredName, SortOrder, WhenPresent } from './common.js';

export class CreateFoodCategoryDto {
  @RequiredName(50)
  name: string;
}

export class UpdateFoodCategoryDto {
  @OptionalName(50)
  name?: string;
}

export class CreateFoodItemDto {
  @Type(() => Number) @IsInt() @Min(1)
  category_id: number;

  @RequiredName(100)
  name: string;

  @IsOptional() @IsString() @MaxLength(2000)
  description?: string | null;

  @ImageUrl()
  photo_url?: string | null;

  @Price()
  price: number;

  @IsOptional() @IsBoolean()
  is_available?: boolean;

  @SortOrder()
  sort_order?: number;
}

export class UpdateFoodItemDto {
  @WhenPresent() @Type(() => Number) @IsInt() @Min(1)
  category_id?: number;

  @OptionalName(100)
  name?: string;

  @IsOptional() @IsString() @MaxLength(2000)
  description?: string | null;

  @ImageUrl()
  photo_url?: string | null;

  @WhenPresent() @Price()
  price?: number;

  @WhenPresent() @IsBoolean()
  is_available?: boolean;

  @SortOrder()
  sort_order?: number;
}

export class FoodAvailabilityDto {
  @IsBoolean()
  is_available: boolean;
}

