import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import { ImageCleanupService } from '../cloudinary/image-cleanup.service.js';
import { ContentAccessService } from '../content-access.service.js';
import { audit } from '../content-utils.js';
import type { CreateChefDto, UpdateChefDto } from '../dto/chef.dto.js';

const NOT_FOUND = 'Chef not found';

@Injectable()
export class ChefsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly access: ContentAccessService,
    private readonly images: ImageCleanupService,
  ) {}

  list() {
    return this.prisma.chef.findMany({ orderBy: [{ sort_order: 'asc' }, { chef_id: 'asc' }] });
  }

  async create(adminId: number, dto: CreateChefDto) {
    await this.access.assertCanManage(adminId);
    const data: Prisma.ChefCreateInput = {
      name: dto.name.trim(),
      title: dto.title ?? null,
      photo_url: dto.photo_url ?? null,
      description: dto.description ?? null,
      is_active: dto.is_active ?? true,
      sort_order: dto.sort_order ?? 0,
    };
    return this.prisma.$transaction(async (tx) => {
      const chef = await tx.chef.create({ data });
      await audit(tx, adminId, 'chef.create', 'Chef', chef.chef_id, data);
      return chef;
    });
  }

  async update(adminId: number, id: number, dto: UpdateChefDto) {
    await this.access.assertCanManage(adminId);
    const existing = await this.prisma.chef.findUnique({ where: { chef_id: id } });
    if (!existing) throw new NotFoundException(NOT_FOUND);

    const data: Prisma.ChefUpdateInput = {};
    if (dto.name !== undefined) data.name = dto.name.trim();
    if (dto.title !== undefined) data.title = dto.title;
    if (dto.photo_url !== undefined) data.photo_url = dto.photo_url;
    if (dto.description !== undefined) data.description = dto.description;
    if (dto.is_active !== undefined) data.is_active = dto.is_active;
    if (dto.sort_order !== undefined) data.sort_order = dto.sort_order;
    if (!Object.keys(data).length) return existing;

    const chef = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.chef.update({ where: { chef_id: id }, data });
      await audit(tx, adminId, 'chef.update', 'Chef', id, { changed: Object.keys(data) });
      return updated;
    });
    if (dto.photo_url !== undefined && existing.photo_url !== chef.photo_url) {
      await this.images.releaseIfUnused(existing.photo_url);
    }
    return chef;
  }

  async setStatus(adminId: number, id: number, isActive: boolean) {
    await this.access.assertCanManage(adminId);
    const existing = await this.prisma.chef.findUnique({ where: { chef_id: id } });
    if (!existing) throw new NotFoundException(NOT_FOUND);
    return this.prisma.$transaction(async (tx) => {
      const chef = await tx.chef.update({ where: { chef_id: id }, data: { is_active: isActive } });
      await audit(tx, adminId, 'chef.status', 'Chef', id, { before: existing.is_active, after: isActive });
      return chef;
    });
  }

  async remove(adminId: number, id: number) {
    await this.access.assertCanManage(adminId);
    const existing = await this.prisma.chef.findUnique({ where: { chef_id: id } });
    if (!existing) throw new NotFoundException(NOT_FOUND);
    await this.prisma.$transaction(async (tx) => {
      await tx.chef.delete({ where: { chef_id: id } });
      await audit(tx, adminId, 'chef.delete', 'Chef', id, { before: { name: existing.name } });
    });
    await this.images.releaseIfUnused(existing.photo_url);
    return { chef_id: id, deleted: true };
  }
}
