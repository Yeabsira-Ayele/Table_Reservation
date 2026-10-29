import { ConflictException, ForbiddenException, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { LAYOUT_ROLES } from '../admin/admin.service.js';
import { type SceneLayoutDto, validateLayout } from './scene.validation.js';

const ROW_ID = 1; // one layout for the whole restaurant

@Injectable()
export class SceneService {
  constructor(private readonly prisma: PrismaService) {}

  /** Public: what customers see. layout is null until an admin has saved once. */
  async get() {
    const row = await this.prisma.sceneLayout.findUnique({ where: { id: ROW_ID } });
    return {
      version: String(row?.version ?? 0),
      layout: (row?.data as unknown as SceneLayoutDto | undefined) ?? null,
      updated_at: row?.updated_at ?? null,
    };
  }

  /** Admin: saves the layout. Refuses (409) if somebody saved after the version the editor started from. */
  async save(adminId: number, body: Record<string, unknown>) {
    const admin = await this.prisma.admin.findUnique({
      where: { admin_id: adminId },
      select: { role: true, is_active: true },
    });
    if (!admin || !admin.is_active) throw new ForbiddenException('This admin account is not active');
    if (!LAYOUT_ROLES.includes(admin.role)) throw new ForbiddenException('Only owners and admins can change the 3D scene');

    const layout = validateLayout(body);
    const base = String(body.base_version ?? '');
    return this.prisma.$transaction(
      async (tx: Prisma.TransactionClient) => {
        const row = await tx.sceneLayout.findUnique({ where: { id: ROW_ID } });
        const current = String(row?.version ?? 0);
        if (base !== current) throw new ConflictException('The scene was changed by someone else. Reload and try again.');
        const data = layout as unknown as Prisma.InputJsonValue;
        const saved = await tx.sceneLayout.upsert({
          where: { id: ROW_ID },
          create: { id: ROW_ID, version: 1, data },
          update: { version: { increment: 1 }, data },
        });
        return { version: String(saved.version), updated_at: saved.updated_at.toISOString() };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  }
}
