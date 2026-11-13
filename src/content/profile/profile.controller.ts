import { Body, Controller, Get, Put, Res } from '@nestjs/common';
import type { Response } from 'express';
import { CurrentUser } from '@nestjs/authentication';
import { PublicCacheInvalidationService } from '../../cache-invalidation/public-cache-invalidation.service.js';
import type { AuthUser } from '../content-utils.js';
import { UpdateRestaurantProfileDto } from '../dto/restaurant-profile.dto.js';
import { ProfileService } from './profile.service.js';

@Controller('admin/restaurant-profile')
export class ProfileController {
  constructor(
    private readonly profile: ProfileService,
    private readonly publicCache: PublicCacheInvalidationService,
  ) {}

  @Get()
  get() {
    return this.profile.getForAdmin();
  }

  @Put()
  update(
    @CurrentUser() user: AuthUser,
    @Body() dto: UpdateRestaurantProfileDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.publicCache.afterSuccessfulWrite(['public:profile'], response, () =>
      this.profile.update(Number(user.id), dto),
    );
  }
}
