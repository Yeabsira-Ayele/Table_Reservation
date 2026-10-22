import { Type } from 'class-transformer';
import { IsInt, IsOptional, Matches, Max, Min } from 'class-validator';

const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

export class AvailabilityQueryDto {
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'date must be YYYY-MM-DD' })
  date: string;

  @Matches(TIME_REGEX, { message: 'start_time must be HH:mm' })
  start_time: string;

  @Matches(TIME_REGEX, { message: 'end_time must be HH:mm' })
  end_time: string;

  // Optional: lets the server flag tables that are too small (or need more guests).
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(20)
  party_size?: number;
}