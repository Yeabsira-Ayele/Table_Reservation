import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import { ImageCleanupService } from '../cloudinary/image-cleanup.service.js';
import { ContentAccessService } from '../content-access.service.js';
import { audit } from '../content-utils.js';
import type { UpdateRestaurantProfileDto } from '../dto/restaurant-profile.dto.js';

export const PROFILE_ID = 1; // the only row (also enforced by a CHECK constraint)

const FIELDS = [
  'name', 'description', 'logo_url', 'photo_url', 'address', 'phone', 'email', 'latitude', 'longitude',
] as const;

// The public site only ever sees these columns.
export const publicProfileSelect = {
  name: true,
  description: true,
  logo_url: true,
  photo_url: true,
  address: true,
  phone: true,
  email: true,
  latitude: true,
  longitude: true,
} satisfies Prisma.RestaurantProfileSelect;

@Injectable()
export class ProfileService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly access: ContentAccessService,
    private readonly images: ImageCleanupService,
  ) {}

  // Admin form: before the profile is first saved, return an empty template.
  async getForAdmin() {
    const row = await this.prisma.restaurantProfile.findUnique({ where: { id: PROFILE_ID } });
    if (row) return { ...row, configured: true };
    return {
      id: PROFILE_ID,
      name: null,
      description: null,
      logo_url: null,
      photo_url: null,
      address: null,
      phone: null,
      email: null,
      latitude: null,
      longitude: null,
      updated_at: null,
      configured: false,
    };
  }

  async getPublic() {
    const row = await this.prisma.restaurantProfile.findUnique({
      where: { id: PROFILE_ID },
      select: publicProfileSelect,
    });
    if (!row) throw new NotFoundException('Restaurant profile has not been set up yet');
    return row;
  }

  async update(adminId: number, dto: UpdateRestaurantProfileDto) {
    await this.access.assertCanManage(adminId);
    const existing = await this.prisma.restaurantProfile.findUnique({ where: { id: PROFILE_ID } });

    const changes: Record<string, unknown> = { name: dto.name.trim() };
    for (const key of FIELDS) {
      if (key === 'name') continue;
      if (dto[key] !== undefined) changes[key] = dto[key];
    }
    const merged = { ...existing, ...changes } as Record<string, unknown>;
    if ((merged.latitude == null) !== (merged.longitude == null)) {
      throw new BadRequestException('latitude and longitude must be set together');
    }

    const row = await this.prisma.$transaction(async (tx) => {
      const saved = await tx.restaurantProfile.upsert({
        where: { id: PROFILE_ID },
        create: { ...(changes as Prisma.RestaurantProfileUncheckedCreateInput), id: PROFILE_ID },
        update: changes as Prisma.RestaurantProfileUncheckedUpdateInput,
      });
      await audit(tx, adminId, existing ? 'restaurant_profile.update' : 'restaurant_profile.create',
        'RestaurantProfile', PROFILE_ID, { changed: Object.keys(changes) });
      return saved;
    });

    // Drop replaced images only after the save succeeded (and only if nothing else uses them).
    if (existing) {
      for (const key of ['logo_url', 'photo_url'] as const) {
        if (dto[key] !== undefined && existing[key] !== row[key]) {
          await this.images.releaseIfUnused(existing[key]);
        }
      }
    }
    return { ...row, configured: true };
  }
}
