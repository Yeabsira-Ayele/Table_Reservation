import { Transform, Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Length,
  Max,
  Min,
  ValidateIf,
} from 'class-validator';

const whenPresent = () => ValidateIf((_object, value) => value !== undefined);
const trimName = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CreateHotelRoomTypeDto {
  @Transform(trimName)
  @IsString()
  @Length(1, 100)
  name: string;

  @IsOptional()
  @IsString()
  description?: string | null;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  maxAdults: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  maxChildren?: number;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2, allowNaN: false, allowInfinity: false })
  @Min(0.01)
  @Max(99_999_999.99)
  basePrice: number;
}

export class UpdateHotelRoomTypeDto {
  @whenPresent()
  @Transform(trimName)
  @IsString()
  @Length(1, 100)
  name?: string;

  @IsOptional()
  @IsString()
  description?: string | null;

  @whenPresent()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  maxAdults?: number;

  @whenPresent()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  maxChildren?: number;

  @whenPresent()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2, allowNaN: false, allowInfinity: false })
  @Min(0.01)
  @Max(99_999_999.99)
  basePrice?: number;
}

export class ReplaceHotelRoomTypeAmenitiesDto {
  @IsArray()
  @ArrayUnique()
  @IsUUID('all', { each: true })
  amenityIds: string[];
}

export class ReorderHotelRoomTypeImagesDto {
  @IsArray()
  @ArrayNotEmpty()
  @ArrayUnique()
  @IsUUID('all', { each: true })
  imageIds: string[];
}

export class PublicHotelRoomTypesQueryDto {
  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.split(',').map((id) => id.trim()) : value,
  )
  @IsArray()
  @ArrayNotEmpty()
  @ArrayUnique()
  @IsUUID('all', { each: true })
  amenityIds?: string[];

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(3)
  limit?: number;
}
