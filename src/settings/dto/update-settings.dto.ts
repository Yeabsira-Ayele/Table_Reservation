import { Type } from 'class-transformer';
import { IsBoolean, IsInt, Min } from 'class-validator';

export class UpdateSettingsDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  maxItemsPerGroup!: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  maxGuestsPerGroup!: number;

  @IsBoolean()
  bookingProtectionEnabled!: boolean;
}
