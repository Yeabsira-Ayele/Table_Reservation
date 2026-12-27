import { Injectable } from '@nestjs/common';
import {
  AuthenticationRegistry,
  SessionCookieProvider,
  type SessionRecord,
} from '@nestjs/authentication';
import type { AdminRole } from '@prisma/client';

@Injectable()
export class SessionAuth extends SessionCookieProvider<{
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  roles: AdminRole[];
}> {
  constructor(registry: AuthenticationRegistry) {
    super();
    registry.registerProvider(this);
  }

  async validate(session: SessionRecord) {
    const identity = (
      session.metadata as
        | {
            authIdentity?: {
              id?: string;
              name?: string;
              email?: string;
              isActive?: boolean;
              role?: AdminRole;
            };
          }
        | undefined
    )?.authIdentity;

    if (
      !identity ||
      identity.id !== session.userId ||
      !identity.isActive ||
      !identity.name ||
      !identity.email ||
      !identity.role
    ) {
      return null;
    }

    return {
      id: identity.id,
      name: identity.name,
      email: identity.email,
      role: identity.role,
      roles: [identity.role],
    };
  }
}