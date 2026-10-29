import { Controller, Get } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { PrismaService } from '../../prisma/prisma.service.js';
import { money } from '../content-utils.js';
import { HoursService } from '../hours/hours.service.js';
import { ProfileService } from '../profile/profile.service.js';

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
  ) {}

  // Only categories that currently have something orderable, so the menu has no empty sections.
  @Public()
  @Get('food-categories')
  categories() {
    return this.prisma.foodCategory.findMany({
      where: { items: { some: { is_available: true } } },
      select: { category_id: true, name: true },
      orderBy: { name: 'asc' },
    });
  }

  @Public()
  @Get('food-items')
  async foodItems() {
    const rows = await this.prisma.foodItem.findMany({
      where: { is_available: true },
      select: {
        food_id: true,
        name: true,
        description: true,
        photo_url: true,
        price: true,
        sort_order: true,
        category: { select: { category_id: true, name: true } },
      },
      orderBy: [{ category_id: 'asc' }, { sort_order: 'asc' }, { name: 'asc' }],
    });
    return rows.map((r) => ({ ...r, price: money(r.price) }));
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
  chefs() {
    return this.prisma.chef.findMany({
      where: { is_active: true },
      select: { chef_id: true, name: true, title: true, photo_url: true, description: true, sort_order: true },
      orderBy: [{ sort_order: 'asc' }, { chef_id: 'asc' }],
    });
  }

  @Public()
  @Get('testimonials')
  testimonials() {
    return this.prisma.testimonial.findMany({
      where: { is_published: true },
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
