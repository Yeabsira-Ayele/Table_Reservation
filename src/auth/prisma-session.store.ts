import { Injectable, Logger } from '@nestjs/common';
import {
  AuthenticationStorage,
  type MfaState,
  type SessionRecord,
  type SessionStore,
} from '@nestjs/authentication';
import { Prisma, type Session } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';

/**
 * Keeps login sessions in PostgreSQL (table SESSIONS) so they survive restarts
 * and are shared by every server instance. Registers itself with the
 * authentication module from the constructor, as the module requires.
 */
@Injectable()
export class PrismaSessionStore implements SessionStore {
  private readonly logger = new Logger(PrismaSessionStore.name);

  constructor(
    private readonly prisma: PrismaService,
    storage: AuthenticationStorage,
  ) {
    storage.registerSource({ sessions: this });
  }

  async getSession(id: string): Promise<SessionRecord | undefined> {
    const row = await this.prisma.session.findUnique({
      where: { session_id: id },
      include: {
        admin: {
          select: {
            admin_id: true,
            name: true,
            email: true,
            is_active: true,
            role: true,
          },
        },
      },
    });
    return row ? this.toRecord(row) : undefined;
  }

  async createSession(record: SessionRecord): Promise<void> {
    const adminId = this.toAdminId(record.userId);
    if (adminId === null) {
      throw new Error(`Invalid session user id: ${record.userId}`);
    }

    await this.prisma.session.create({
      data: {
        session_id: record.id,
        admin_id: adminId,
        created_at: record.createdAt,
        expires_at: record.expiresAt,
        last_active_at: record.lastActiveAt,
        mfa: record.mfa ?? null,
        metadata: (record.metadata ?? undefined) as
          | Prisma.InputJsonValue
          | undefined,
      },
    });

    // Housekeeping: keep the table bounded. Never fail a login because of it.
    this.prisma.session
      .deleteMany({ where: { expires_at: { lt: new Date() } } })
      .catch((err: unknown) =>
        this.logger.warn(`Expired-session cleanup failed: ${String(err)}`),
      );
  }

  // One conditional write: only moves forward, and only if the session still exists.
  async touchSession(id: string, lastActiveAt: Date): Promise<void> {
    await this.prisma.session.updateMany({
      where: { session_id: id, last_active_at: { lt: lastActiveAt } },
      data: { last_active_at: lastActiveAt },
    });
  }

  async deleteSession(id: string): Promise<boolean> {
    const { count } = await this.prisma.session.deleteMany({
      where: { session_id: id },
    });
    return count > 0;
  }

  async listUserSessions(userId: string): Promise<SessionRecord[]> {
    const adminId = this.toAdminId(userId);
    if (adminId === null) return [];
    const rows = await this.prisma.session.findMany({
      where: { admin_id: adminId },
    });
    return rows.map((row) => this.toRecord(row));
  }

  async deleteUserSessions(userId: string): Promise<void> {
    const adminId = this.toAdminId(userId);
    if (adminId === null) return;
    await this.prisma.session.deleteMany({ where: { admin_id: adminId } });
  }

  private toAdminId(userId: string): number | null {
    const id = Number(userId);
    return Number.isInteger(id) ? id : null;
  }

  private toRecord(
    row:
      | Session
      | Prisma.SessionGetPayload<{
          include: {
            admin: {
              select: {
                admin_id: true;
                name: true;
                email: true;
                is_active: true;
                role: true;
              };
            };
          };
        }>,
  ): SessionRecord {
    const admin = 'admin' in row ? row.admin : null;
    const existingMetadata =
      row.metadata && typeof row.metadata === 'object'
        ? (row.metadata as Record<string, unknown>)
        : {};
    return {
      id: row.session_id,
      userId: String(row.admin_id),
      createdAt: row.created_at,
      expiresAt: row.expires_at,
      lastActiveAt: row.last_active_at,
      ...(row.mfa ? { mfa: row.mfa as MfaState } : {}),
      ...(Object.keys(existingMetadata).length > 0 ||
      admin
        ? {
            metadata: {
              ...existingMetadata,
              ...(admin
                ? {
                    authIdentity: {
                      id: String(admin.admin_id),
                      name: admin.name,
                      email: admin.email,
                      isActive: admin.is_active,
                      role: admin.role,
                    },
                  }
                : {}),
            },
          }
        : {}),
    };
  }
}
