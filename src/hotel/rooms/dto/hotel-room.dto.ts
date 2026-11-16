import { Transform, Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Length,
  Max,
  Min,
  ValidateIf,
} from 'class-validator';
import { HotelRoomStatus } from '@prisma/client';

const whenPresent = () => ValidateIf((_object, value) => value !== undefined);
const trimRoomNumber = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CreateHotelRoomDto {
  @Transform(trimRoomNumber)
  @IsString()
  @Length(1, 20)
  roomNumber: string;

  @IsUUID('all')
  roomTypeId: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  floor?: number | null;
}

export class UpdateHotelRoomDto {
  @whenPresent()
  @Transform(trimRoomNumber)
  @IsString()
  @Length(1, 20)
  roomNumber?: string;

  @whenPresent()
  @IsUUID('all')
  roomTypeId?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  floor?: number | null;
}

export class UpdateHotelRoomStatusDto {
  @IsEnum(HotelRoomStatus)
  status: HotelRoomStatus;
}

export class HotelRoomsQueryDto {
  @IsOptional()
  @IsEnum(HotelRoomStatus)
  status?: HotelRoomStatus;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  floor?: number;

  @IsOptional()
  @IsUUID('all')
  roomTypeId?: string;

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
