import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import { ImageCleanupService } from '../cloudinary/image-cleanup.service.js';
import { ContentAccessService } from '../content-access.service.js';
import { audit } from '../content-utils.js';
import type { CreateTestimonialDto, UpdateTestimonialDto } from '../dto/testimonial.dto.js';

const NOT_FOUND = 'Testimonial not found';

@Injectable()
export class TestimonialsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly access: ContentAccessService,
    private readonly images: ImageCleanupService,
  ) {}

  list() {
    return this.prisma.testimonial.findMany({
      orderBy: [{ sort_order: 'asc' }, { testimonial_id: 'asc' }],
    });
  }

  async create(adminId: number, dto: CreateTestimonialDto) {
    await this.access.assertCanManage(adminId);
    const data: Prisma.TestimonialCreateInput = {
      customer_name: dto.customer_name.trim(),
      description: dto.description.trim(),
      photo_url: dto.photo_url ?? null,
      is_published: dto.is_published ?? false, // new testimonials stay hidden until published
      sort_order: dto.sort_order ?? 0,
    };
    return this.prisma.$transaction(async (tx) => {
      const row = await tx.testimonial.create({ data });
      await audit(tx, adminId, 'testimonial.create', 'Testimonial', row.testimonial_id, {
        customer_name: data.customer_name,
        is_published: data.is_published,
      });
      return row;
    });
  }

  async update(adminId: number, id: number, dto: UpdateTestimonialDto) {
    await this.access.assertCanManage(adminId);
    const existing = await this.prisma.testimonial.findUnique({ where: { testimonial_id: id } });
    if (!existing) throw new NotFoundException(NOT_FOUND);

    const data: Prisma.TestimonialUpdateInput = {};
    if (dto.customer_name !== undefined) data.customer_name = dto.customer_name.trim();
    if (dto.description !== undefined) data.description = dto.description.trim();
    if (dto.photo_url !== undefined) data.photo_url = dto.photo_url;
    if (dto.is_published !== undefined) data.is_published = dto.is_published;
    if (dto.sort_order !== undefined) data.sort_order = dto.sort_order;
    if (!Object.keys(data).length) return existing;

    const row = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.testimonial.update({ where: { testimonial_id: id }, data });
      await audit(tx, adminId, 'testimonial.update', 'Testimonial', id, { changed: Object.keys(data) });
      return updated;
    });
    if (dto.photo_url !== undefined && existing.photo_url !== row.photo_url) {
      await this.images.releaseIfUnused(existing.photo_url);
    }
    return row;
  }

  async setPublished(adminId: number, id: number, isPublished: boolean) {
    await this.access.assertCanManage(adminId);
    const existing = await this.prisma.testimonial.findUnique({ where: { testimonial_id: id } });
    if (!existing) throw new NotFoundException(NOT_FOUND);
    return this.prisma.$transaction(async (tx) => {
      const row = await tx.testimonial.update({
        where: { testimonial_id: id },
        data: { is_published: isPublished },
      });
      await audit(tx, adminId, 'testimonial.publish', 'Testimonial', id, {
        before: existing.is_published,
        after: isPublished,
      });
      return row;
    });
  }

  async remove(adminId: number, id: number) {
    await this.access.assertCanManage(adminId);
    const existing = await this.prisma.testimonial.findUnique({ where: { testimonial_id: id } });
    if (!existing) throw new NotFoundException(NOT_FOUND);
    await this.prisma.$transaction(async (tx) => {
      await tx.testimonial.delete({ where: { testimonial_id: id } });
      await audit(tx, adminId, 'testimonial.delete', 'Testimonial', id, {
        before: { customer_name: existing.customer_name },
      });
    });
    await this.images.releaseIfUnused(existing.photo_url);
    return { testimonial_id: id, deleted: true };
  }
}
