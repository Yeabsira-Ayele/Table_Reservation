import { BadRequestException, Controller, Get, Query } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { PrismaService } from '../../prisma/prisma.service.js';
import { money } from '../content-utils.js';
import { HoursService } from '../hours/hours.service.js';
import { ProfileService } from '../profile/profile.service.js';
import { PublicFoodCacheService } from './public-food-cache.service.js';

function parseBoundedInteger(value: string | undefined, field: string, maximum: number) {
  if (value === undefined) return undefined;
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > maximum) {
    throw new BadRequestException(`${field} must be an integer between 1 and ${maximum}`);
  }
  return parsed;
}

/**
 * Read-only website endpoints. Everything here is @Public(), so each query selects
 * an explicit list of columns and filters out hidden rows in the database - nothing
 * admin-only (timestamps, flags, audit data) can leak by accident.
 */
@Controller()
export class PublicContentController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly profile: ProfileService,
    private readonly hours: HoursService,
    private readonly publicFoodCache: PublicFoodCacheService,
  ) {}

  // Only categories that currently have something orderable, so the menu has no empty sections.
  @Public()
  @Get('food-categories')
  categories(@Query('limit') limitValue?: string) {
    const limit = parseBoundedInteger(limitValue, 'limit', 3);
    return this.publicFoodCache.getOrSet(`categories:${limitValue ?? ''}`, () =>
      this.prisma.foodCategory.findMany({
        where: { items: { some: { is_available: true } } },
        select: { category_id: true, name: true },
        orderBy: { name: 'asc' },
        ...(limit === undefined ? {} : { take: limit }),
      }),
    );
  }

  @Public()
  @Get('food-items')
  async foodItems(
    @Query('id') idValue?: string,
    @Query('categoryId') categoryIdValue?: string,
    @Query('limit') limitValue?: string,
  ) {
    const id = parseBoundedInteger(idValue, 'id', Number.MAX_SAFE_INTEGER);
    const categoryId = parseBoundedInteger(categoryIdValue, 'categoryId', Number.MAX_SAFE_INTEGER);
    const limit = parseBoundedInteger(limitValue, 'limit', 3);
    if (id !== undefined && (categoryId !== undefined || limit !== undefined)) {
      throw new BadRequestException('id cannot be combined with categoryId or limit');
    }
    if (categoryId !== undefined && limit === undefined) {
      throw new BadRequestException('categoryId requires a bounded limit');
    }
    const key = `items:${idValue ?? ''}:${categoryIdValue ?? ''}:${limitValue ?? ''}`;
    return this.publicFoodCache.getOrSet(key, async () => {
      const rows = await this.prisma.foodItem.findMany({
        where: {
          is_available: true,
          ...(id === undefined ? {} : { food_id: id }),
          ...(categoryId === undefined ? {} : { category_id: categoryId }),
        },
        ...(id === undefined
          ? limit === undefined
            ? {}
            : { take: limit }
          : { take: 1 }),
        select: {
          food_id: true,
          name: true,
          description: true,
          photo_url: true,
          price: true,
          sort_order: true,
          category: { select: { category_id: true, name: true } },
        },
        orderBy: categoryId !== undefined || limit !== undefined
          ? [{ category: { name: 'asc' } }, { sort_order: 'asc' }, { name: 'asc' }]
          : [{ category_id: 'asc' }, { sort_order: 'asc' }, { name: 'asc' }],
      });
      return rows.map((r) => ({ ...r, price: money(r.price) }));
    });
  }

  @Public()
  @Get('restaurant-profile')
  restaurantProfile() {
    return this.profile.getPublic();
  }

  @Public()
  @Get('opening-hours')
  openingHours() {
    return this.hours.getPublic();
  }

  @Public()
  @Get('chefs')
  chefs(@Query('id') idValue?: string) {
    const id = parseBoundedInteger(idValue, 'id', Number.MAX_SAFE_INTEGER);
    return this.prisma.chef.findMany({
      where: { is_active: true, ...(id === undefined ? {} : { chef_id: id }) },
      ...(id === undefined ? {} : { take: 1 }),
      select: { chef_id: true, name: true, title: true, photo_url: true, description: true, sort_order: true },
      orderBy: [{ sort_order: 'asc' }, { chef_id: 'asc' }],
    });
  }

  @Public()
  @Get('testimonials')
  testimonials(@Query('id') idValue?: string) {
    const id = parseBoundedInteger(idValue, 'id', Number.MAX_SAFE_INTEGER);
    return this.prisma.testimonial.findMany({
      where: { is_published: true, ...(id === undefined ? {} : { testimonial_id: id }) },
      ...(id === undefined ? {} : { take: 1 }),
      select: {
        testimonial_id: true,
        customer_name: true,
        description: true,
        photo_url: true,
        sort_order: true,
      },
      orderBy: [{ sort_order: 'asc' }, { testimonial_id: 'asc' }],
    });
  }
}
