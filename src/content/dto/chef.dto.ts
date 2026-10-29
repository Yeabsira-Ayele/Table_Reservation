import { IsBoolean, IsOptional, IsString, MaxLength } from 'class-validator';
import { ImageUrl, OptionalName, RequiredName, SortOrder, WhenPresent } from './common.js';

export class CreateChefDto {
  @RequiredName(100)
  name: string;

  @IsOptional() @IsString() @MaxLength(100)
  title?: string | null;

  @ImageUrl()
  photo_url?: string | null;

  @IsOptional() @IsString() @MaxLength(2000)
  description?: string | null;

  @IsOptional() @IsBoolean()
  is_active?: boolean;

  @SortOrder()
  sort_order?: number;
}

export class UpdateChefDto {
  @OptionalName(100)
  name?: string;

  @IsOptional() @IsString() @MaxLength(100)
  title?: string | null;

  @ImageUrl()
  photo_url?: string | null;

  @IsOptional() @IsString() @MaxLength(2000)
  description?: string | null;

  @WhenPresent() @IsBoolean()
  is_active?: boolean;

  @SortOrder()
  sort_order?: number;
}

export class ChefStatusDto {
  @IsBoolean()
  is_active: boolean;
}
