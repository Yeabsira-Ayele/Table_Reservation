import { Injectable, NotFoundException } from '@nestjs/common';
import { ContactMessageStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import { ContentAccessService } from '../content-access.service.js';
import type { CreateContactMessageDto } from '../dto/contact-message.dto.js';

@Injectable()
export class ContactMessagesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly access: ContentAccessService,
  ) {}

  create(dto: CreateContactMessageDto) {
    return this.prisma.contactMessage.create({
      data: { name: dto.name, email: dto.email, message: dto.message },
      select: { id: true, createdAt: true },
    });
  }

  async list(adminId: number) {
    await this.access.assertCanManage(adminId);
    return this.prisma.contactMessage.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(adminId: number, id: string, status: ContactMessageStatus) {
    await this.access.assertCanManage(adminId);
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.contactMessage.findUnique({
        where: { id },
      });
      if (!existing) throw new NotFoundException('Contact message not found');
      if (existing.status === status) return existing;

      const updated = await tx.contactMessage.update({
        where: { id },
        data: { status },
      });
      await tx.auditLog.create({
        data: {
          admin_id: adminId,
          action: 'contact_message.status',
          entity: 'ContactMessage',
          entity_id: id,
          diff: { before: existing.status, after: status },
        },
      });
      return updated;
    });
  }
}
