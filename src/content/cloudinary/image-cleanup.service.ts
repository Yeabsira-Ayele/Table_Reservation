import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CloudinaryService, publicIdFromUrl } from './cloudinary.service.js';

/**
 * Deletes a replaced/removed image from Cloudinary, but only when
 *  - it is one of our own Cloudinary images, and
 *  - no database row still points at it (images can be shared by several records).
 * Callers invoke it AFTER their database change has committed, and it never throws:
 * a leftover image is harmless, a wrongly deleted one is not.
 */
@Injectable()
export class ImageCleanupService {
  private readonly logger = new Logger(ImageCleanupService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinary: CloudinaryService,
  ) {}

  private async isReferenced(url: string): Promise<boolean> {
    const [food, chef, testimonial, profile] = await Promise.all([
      this.prisma.foodItem.count({ where: { photo_url: url } }),
      this.prisma.chef.count({ where: { photo_url: url } }),
      this.prisma.testimonial.count({ where: { photo_url: url } }),
      this.prisma.restaurantProfile.count({
        where: { OR: [{ logo_url: url }, { photo_url: url }] },
      }),
    ]);
    return food + chef + testimonial + profile > 0;
  }

  async releaseIfUnused(url: string | null | undefined): Promise<void> {
    if (!url) return;
    try {
      const publicId = publicIdFromUrl(url, this.cloudinary.cloudName);
      if (!publicId) return; // not ours (or Cloudinary not configured): leave it alone
      if (await this.isReferenced(url)) return;
      await this.cloudinary.destroyByPublicId(publicId);
    } catch (error) {
      this.logger.warn(`Image cleanup skipped: ${(error as Error)?.message ?? error}`);
    }
  }
}
