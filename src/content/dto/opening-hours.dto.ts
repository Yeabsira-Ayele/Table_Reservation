import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsInt,
  Matches,
  Max,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;

export class OpeningHoursDayDto {
  @Type(() => Number) @IsInt() @Min(0) @Max(6) // 0 = Sunday ... 6 = Saturday
  day_of_week: number;

  @IsBoolean()
  is_closed: boolean;

  // Required for open days. For a closed day they may be left out (the stored times are kept).
  @ValidateIf((o: OpeningHoursDayDto) => !o.is_closed || o.open_time !== undefined)
  @Matches(HHMM, { message: 'open_time must be HH:mm (24-hour)' })
  open_time?: string;

  @ValidateIf((o: OpeningHoursDayDto) => !o.is_closed || o.close_time !== undefined)
  @Matches(HHMM, { message: 'close_time must be HH:mm (24-hour)' })
  close_time?: string;
}

export class UpdateOpeningHoursDto {
  @IsArray() @ArrayMinSize(7) @ArrayMaxSize(7)
  @ValidateNested({ each: true }) @Type(() => OpeningHoursDayDto)
  days: OpeningHoursDayDto[];
}
