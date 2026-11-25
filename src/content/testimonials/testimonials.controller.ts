import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Res } from '@nestjs/common';
import type { Response } from 'express';
import { CurrentUser } from '@nestjs/authentication';
import { PublicCacheInvalidationService } from '../../cache-invalidation/public-cache-invalidation.service.js';
import type { AuthUser } from '../content-utils.js';
import {
  CreateTestimonialDto,
  TestimonialPublishDto,
  UpdateTestimonialDto,
} from '../dto/testimonial.dto.js';
import { TestimonialsService } from './testimonials.service.js';

@Controller('admin/testimonials')
export class TestimonialsController {
  constructor(
    private readonly testimonials: TestimonialsService,
    private readonly publicCache: PublicCacheInvalidationService,
  ) {}

  @Get()
  list() {
    return this.testimonials.list();
  }

  @Post()
  create(
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateTestimonialDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.publicCache.afterSuccessfulWrite(['public:testimonials'], response, () =>
      this.testimonials.create(Number(user.id), dto),
    (testimonial) => testimonial.is_published
      ? [{ type: 'testimonial', id: testimonial.testimonial_id }]
      : [],
    );
  }

  @Patch(':id/publish')
  setPublished(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: TestimonialPublishDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.publicCache.afterSuccessfulWrite(['public:testimonials'], response, () =>
      this.testimonials.setPublished(Number(user.id), id, dto.is_published),
    (testimonial) => testimonial.is_published
      ? [{ type: 'testimonial', id: testimonial.testimonial_id }]
      : [],
    );
  }

  @Patch(':id')
  update(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateTestimonialDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.publicCache.afterSuccessfulWrite(['public:testimonials'], response, () =>
      this.testimonials.update(Number(user.id), id, dto),
    (testimonial) => testimonial.is_published
      ? [{ type: 'testimonial', id: testimonial.testimonial_id }]
      : [],
    );
  }

  @Delete(':id')
  remove(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.publicCache.afterSuccessfulWrite(['public:testimonials'], response, () =>
      this.testimonials.remove(Number(user.id), id),
    );
  }
}
