import { Body, Controller, Delete, Get, HttpCode, Post, Put, Res } from '@nestjs/common';
import type { Response } from 'express';
import { CurrentUser } from '@nestjs/authentication';
import { PublicCacheInvalidationService } from '../cache-invalidation/public-cache-invalidation.service.js';
import { LayoutService } from './layout.service.js';
import { PublishLayoutDto, SaveDraftDto } from './dto/layout.dto.js';

type AuthUser = { id: string };

// Every route here needs a signed-in owner/admin (the global guard does the
// sign-in check; the service checks the role). None of them is @Public().
@Controller('admin/layout')
export class LayoutController {
  constructor(
    private readonly layoutService: LayoutService,
    private readonly publicCache: PublicCacheInvalidationService,
  ) {}

  // The admin's saved draft (or null) and the current published version.
  @Get('draft')
  getDraft(@CurrentUser() user: AuthUser) {
    return this.layoutService.getDraft(Number(user.id));
  }

  // Saves the draft. Only writes LAYOUT_DRAFT, never the live tables.
  @Put('draft')
  saveDraft(@CurrentUser() user: AuthUser, @Body() dto: SaveDraftDto) {
    return this.layoutService.saveDraft(Number(user.id), dto);
  }

  @Delete('draft')
  deleteDraft(@CurrentUser() user: AuthUser) {
    return this.layoutService.deleteDraft(Number(user.id));
  }

  // The only route that changes the live layout.
  @Post('publish')
  @HttpCode(200)
  publish(
    @CurrentUser() user: AuthUser,
    @Body() dto: PublishLayoutDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.publicCache.afterSuccessfulWrite(['public:layout'], response, () =>
      this.layoutService.publish(Number(user.id), dto),
    );
  }
}
