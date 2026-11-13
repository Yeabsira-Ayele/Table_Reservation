import { Body, Controller, Get, Put, Res } from '@nestjs/common';
import type { Response } from 'express';
import { CurrentUser } from '@nestjs/authentication';
import { PublicCacheInvalidationService } from '../../cache-invalidation/public-cache-invalidation.service.js';
import type { AuthUser } from '../content-utils.js';
import { UpdateOpeningHoursDto } from '../dto/opening-hours.dto.js';
import { HoursService } from './hours.service.js';

@Controller('admin/opening-hours')
export class HoursController {
  constructor(
    private readonly hours: HoursService,
    private readonly publicCache: PublicCacheInvalidationService,
  ) {}

  @Get()
  get() {
    return this.hours.getAdmin();
  }

  @Put()
  update(
    @CurrentUser() user: AuthUser,
    @Body() dto: UpdateOpeningHoursDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.publicCache.afterSuccessfulWrite(['public:opening-hours'], response, () =>
      this.hours.update(Number(user.id), dto),
    );
  }
}
