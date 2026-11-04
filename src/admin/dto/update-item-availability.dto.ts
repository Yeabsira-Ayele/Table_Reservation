import { ItemStatus } from '@prisma/client';
import { IsEnum } from 'class-validator';

export class UpdateItemAvailabilityDto {
  @IsEnum(ItemStatus)
  status!: ItemStatus;
}
