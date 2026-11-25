import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Res } from '@nestjs/common';
import type { Response } from 'express';
import { CurrentUser } from '@nestjs/authentication';
import { PublicCacheInvalidationService } from '../../cache-invalidation/public-cache-invalidation.service.js';
import type { AuthUser } from '../content-utils.js';
import { ChefStatusDto, CreateChefDto, UpdateChefDto } from '../dto/chef.dto.js';
import { ChefsService } from './chefs.service.js';

@Controller('admin/chefs')
export class ChefsController {
  constructor(
    private readonly chefs: ChefsService,
    private readonly publicCache: PublicCacheInvalidationService,
  ) {}

  @Get()
  list() {
    return this.chefs.list();
  }

  @Post()
  create(
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateChefDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.publicCache.afterSuccessfulWrite(['public:chefs'], response, () =>
      this.chefs.create(Number(user.id), dto),
    (chef) => chef.is_active ? [{ type: 'chef', id: chef.chef_id }] : [],
    );
  }

  @Patch(':id/status')
  setStatus(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ChefStatusDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.publicCache.afterSuccessfulWrite(['public:chefs'], response, () =>
      this.chefs.setStatus(Number(user.id), id, dto.is_active),
    (chef) => chef.is_active ? [{ type: 'chef', id: chef.chef_id }] : [],
    );
  }

  @Patch(':id')
  update(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateChefDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.publicCache.afterSuccessfulWrite(['public:chefs'], response, () =>
      this.chefs.update(Number(user.id), id, dto),
    (chef) => chef.is_active ? [{ type: 'chef', id: chef.chef_id }] : [],
    );
  }

  @Delete(':id')
  remove(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.publicCache.afterSuccessfulWrite(['public:chefs'], response, () =>
      this.chefs.remove(Number(user.id), id),
    );
  }
}
