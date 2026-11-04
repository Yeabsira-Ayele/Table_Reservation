import { BadRequestException, ForbiddenException, Injectable } from '@nestjs/common';
import { AdminRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';

// Same rule as the floor plan: only owners and admins change what the public sees.
export const CONTENT_ROLES: AdminRole[] = [AdminRole.owner, AdminRole.admin];

/**
 * Role check for every content write. The role is read from the database for the
 * signed-in admin (never from the request body), exactly like AdminService does
 * for the floor plan. The global session guard already rejects anonymous callers.
 */
@Injectable()
export class ContentAccessService {
  constructor(private readonly prisma: PrismaService) {}

  async assertCanManage(adminId: number): Promise<void> {
    if (!Number.isInteger(adminId)) {
      throw new BadRequestException('Authenticated admin id must be an integer');
    }
    const admin = await this.prisma.admin.findUnique({
      where: { admin_id: adminId },
      select: { role: true, is_active: true },
    });
    if (!admin || !admin.is_active) {
      throw new ForbiddenException('This admin account is not active');
    }
    if (!CONTENT_ROLES.includes(admin.role)) {
      throw new ForbiddenException('Only owners and admins can change website content');
    }
  }
}
