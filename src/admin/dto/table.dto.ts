import { TableCategory, TableShape, TableStatus } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsEnum, IsInt, IsNumber, IsOptional, IsString, Length, Max, Min,
} from 'class-validator';

export class CreateTableDto {
  @IsString() @Length(1, 50)
  name: string;

  @IsEnum(TableCategory)
  category: TableCategory;

  @IsOptional() @IsEnum(TableShape)
  shape?: TableShape;

  @Type(() => Number) @IsInt() @Min(1) @Max(20)
  seating_capacity: number;

  @IsOptional() @Type(() => Number) @IsInt() @Min(1)
  min_capacity?: number;

  // rect tables
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0.1) @Max(10)
  width?: number;

  @IsOptional() @Type(() => Number) @IsNumber() @Min(0.1) @Max(10)
  depth?: number;

  // round tables
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0.1) @Max(5)
  radius?: number;

  @Type(() => Number) @IsNumber() @Min(-50) @Max(50)
  pos_x: number;

  @Type(() => Number) @IsNumber() @Min(-50) @Max(50)
  pos_z: number;

  @IsOptional() @Type(() => Number) @IsInt() @Min(0) @Max(359)
  rotation?: number;

  @IsOptional() @IsEnum(TableStatus)
  status?: TableStatus;

  @IsOptional() @Type(() => Number) @IsInt()
  zone_id?: number;
}

// Every field optional. Send zone_id: null to remove a table from its zone.
export class UpdateTableDto {
  @IsOptional() @IsString() @Length(1, 50)
  name?: string;

  @IsOptional() @IsEnum(TableCategory)
  category?: TableCategory;

  @IsOptional() @IsEnum(TableShape)
  shape?: TableShape;

  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(20)
  seating_capacity?: number;

  @IsOptional() @Type(() => Number) @IsInt() @Min(1)
  min_capacity?: number;

  @IsOptional() @Type(() => Number) @IsNumber() @Min(0.1) @Max(10)
  width?: number;

  @IsOptional() @Type(() => Number) @IsNumber() @Min(0.1) @Max(10)
  depth?: number;

  @IsOptional() @Type(() => Number) @IsNumber() @Min(0.1) @Max(5)
  radius?: number;

  @IsOptional() @Type(() => Number) @IsNumber() @Min(-50) @Max(50)
  pos_x?: number;

  @IsOptional() @Type(() => Number) @IsNumber() @Min(-50) @Max(50)
  pos_z?: number;

  @IsOptional() @Type(() => Number) @IsInt() @Min(0) @Max(359)
  rotation?: number;

  @IsOptional() @IsEnum(TableStatus)
  status?: TableStatus;

  @IsOptional() @Type(() => Number) @IsInt()
  zone_id?: number | null;
}