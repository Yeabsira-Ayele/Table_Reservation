import { AreaType } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, Length } from 'class-validator';

export class CreateZoneDto {
  @IsString() @Length(1, 50)
  name: string;

  @IsOptional() @IsEnum(AreaType)
  area_type?: AreaType;

  @IsOptional() @Type(() => Number) @IsInt()
  sort_order?: number;
}

export class UpdateZoneDto {
  @IsOptional() @IsString() @Length(1, 50)
  name?: string;

  @IsOptional() @IsEnum(AreaType)
  area_type?: AreaType;

  @IsOptional() @Type(() => Number) @IsInt()
  sort_order?: number;
}
