import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  Optional,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthenticationGuard } from '@nestjs/authentication';
import { AdminRole } from '@prisma/client';
import { ALLOWED_ROLES_KEY } from './roles.decorator.js';

const AUTHENTICATION_PUBLIC = Symbol.for('@nestjs/authentication:public');

const EXISTING_ADMIN_ROLES: ReadonlySet<AdminRole> = new Set([
  AdminRole.owner,
  AdminRole.admin,
  AdminRole.staff,
]);

type RequestWithUser = { user?: { id?: string; role?: AdminRole } | null };

@Injectable()
export class RolePolicyGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @Optional() private readonly authGuard?: AuthenticationGuard,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(
      AUTHENTICATION_PUBLIC,
      [context.getHandler(), context.getClass()],
    );
    if (isPublic) return true;

    const req = context.switchToHttp().getRequest<RequestWithUser>();
    if (!req?.user && this.authGuard) {
      const ok = await this.authGuard.canActivate(context);
      if (!ok) return false;
    }

    const user = req?.user;
    if (!user || !user.role) {
      throw new UnauthorizedException('Authentication required');
    }

    const allowedRoles = this.reflector.getAllAndOverride<AdminRole[]>(
      ALLOWED_ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (allowedRoles !== undefined) {
      if (!allowedRoles.includes(user.role)) {
        throw new ForbiddenException(
          'You do not have permission to access this resource',
        );
      }
      return true;
    }

    if (!EXISTING_ADMIN_ROLES.has(user.role)) {
      throw new ForbiddenException(
        'Access denied for this role on this endpoint',
      );
    }

    return true;
  }
}
