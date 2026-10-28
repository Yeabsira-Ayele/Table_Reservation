import { TableCategory, TableShape } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize, IsArray, IsEnum, IsInt, IsNumber, IsOptional, IsString,
  Length, Max, Min, ValidateNested,
} from 'class-validator';

// One table in a layout. Only pos_x, pos_z and rotation are applied to tables
// that already exist; the other fields matter for new tables (table_id null).
// There is deliberately no `status`, `zone_id` or `min_capacity`: a layout
// save can never change availability.
export class LayoutTableDto {
  // null (or missing) = a new table.
  @IsOptional() @IsInt() @Min(1)
  table_id?: number | null;

  // The editor's own key for a new table (ignored by the server). Handy for
  // pointing a problem at the right table in an unsaved draft.
  @IsOptional() @IsString() @Length(1, 64)
  client_id?: string;

  @IsString() @Length(1, 50)
  name: string;

  @IsEnum(TableCategory)
  category: TableCategory;

  @IsEnum(TableShape)
  shape: TableShape;

  @IsInt() @Min(1) @Max(20)
  seating_capacity: number;

  @IsOptional() @IsNumber() @Min(0.1) @Max(10)
  width?: number | null;

  @IsOptional() @IsNumber() @Min(0.1) @Max(10)
  depth?: number | null;

  @IsOptional() @IsNumber() @Min(0.1) @Max(5)
  radius?: number | null;

  // Wide limits on purpose: the precise room limits are checked by the rules,
  // which can say *which* table is wrong and why.
  @IsNumber() @Min(-1000) @Max(1000)
  pos_x: number;

  @IsNumber() @Min(-1000) @Max(1000)
  pos_z: number;

  // Not capped here either: the rules explain "whole number 0..359".
  @IsNumber() @Min(-100000) @Max(100000)
  rotation: number;
}

export class PublishLayoutDto {
  @IsString() @Length(1, 64)
  base_version: string;

  @IsArray() @ArrayMaxSize(60) @ValidateNested({ each: true }) @Type(() => LayoutTableDto)
  tables: LayoutTableDto[];

  @IsArray() @ArrayMaxSize(60) @IsInt({ each: true }) @Min(1, { each: true })
  removed: number[];
}

// A draft is the same shape as a publish request, but it is allowed to be
// half-finished (tables out of bounds, overlapping, ...). Saving it never
// validates the layout and never touches TABLES.
export class SaveDraftDto {
  @IsString() @Length(1, 64)
  base_version: string;

  @IsArray() @ArrayMaxSize(60) @ValidateNested({ each: true }) @Type(() => LayoutTableDto)
  tables: LayoutTableDto[];

  @IsArray() @ArrayMaxSize(60) @IsInt({ each: true }) @Min(1, { each: true })
  removed: number[];
}
