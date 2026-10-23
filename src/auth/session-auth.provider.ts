import { Injectable } from '@nestjs/common';
import {
  AuthenticationRegistry,
  SessionCookieProvider,
  type SessionRecord,
} from '@nestjs/authentication';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class SessionAuth extends SessionCookieProvider<{
  id: string;
  name: string;
  email: string;
  roles: string[];
}> {
  constructor(
    private readonly prisma: PrismaService,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerProvider(this);
  }

  async validate(session: SessionRecord) {
    const admin = await this.prisma.admin.findUnique({
      where: { admin_id: Number(session.userId) },
      select: {
        admin_id: true,
        name: true,
        email: true,
        is_active: true,
      },
    });

    if (!admin || !admin.is_active) {
      return null;
    }

    return {
      id: String(admin.admin_id),
      name: admin.name,
      email: admin.email,
      roles: ['admin'],
    };
  }
}