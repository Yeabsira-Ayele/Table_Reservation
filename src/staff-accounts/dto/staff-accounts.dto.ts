import { AdminRole } from '@prisma/client';
import {
  IsEmail,
  IsIn,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export const MANAGED_STAFF_ROLES = [
  AdminRole.waiter,
  AdminRole.cashier,
] as const;

export type ManagedStaffRole = (typeof MANAGED_STAFF_ROLES)[number];

export class CreateStaffAccountDto {
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name!: string;

  @IsEmail()
  @MaxLength(255)
  email!: string;

  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password!: string;

  @IsIn(MANAGED_STAFF_ROLES)
  role!: ManagedStaffRole;
}

export class ResetStaffPasswordDto {
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  newPassword!: string;
}
