import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { AuthUser } from '../content-utils.js';
import {
  CreateTestimonialDto,
  TestimonialPublishDto,
  UpdateTestimonialDto,
} from '../dto/testimonial.dto.js';
import { TestimonialsService } from './testimonials.service.js';

@Controller('admin/testimonials')
export class TestimonialsController {
  constructor(private readonly testimonials: TestimonialsService) {}

  @Get()
  list() {
    return this.testimonials.list();
  }

  @Post()
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateTestimonialDto) {
    return this.testimonials.create(Number(user.id), dto);
  }

  @Patch(':id/publish')
  setPublished(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: TestimonialPublishDto,
  ) {
    return this.testimonials.setPublished(Number(user.id), id, dto.is_published);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateTestimonialDto,
  ) {
    return this.testimonials.update(Number(user.id), id, dto);
  }

  @Delete(':id')
  remove(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return this.testimonials.remove(Number(user.id), id);
  }
}
