import { SetMetadata } from '@nestjs/common';
import type { AdminRole } from '@prisma/client';

export const ALLOWED_ROLES_KEY = Symbol('app:allowed_roles');

export const AllowedRoles = (...roles: AdminRole[]) =>
  SetMetadata(ALLOWED_ROLES_KEY, roles);
