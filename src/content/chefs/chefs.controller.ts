import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { AuthUser } from '../content-utils.js';
import { ChefStatusDto, CreateChefDto, UpdateChefDto } from '../dto/chef.dto.js';
import { ChefsService } from './chefs.service.js';

@Controller('admin/chefs')
export class ChefsController {
  constructor(private readonly chefs: ChefsService) {}

  @Get()
  list() {
    return this.chefs.list();
  }

  @Post()
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateChefDto) {
    return this.chefs.create(Number(user.id), dto);
  }

  @Patch(':id/status')
  setStatus(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ChefStatusDto,
  ) {
    return this.chefs.setStatus(Number(user.id), id, dto.is_active);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateChefDto,
  ) {
    return this.chefs.update(Number(user.id), id, dto);
  }

  @Delete(':id')
  remove(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return this.chefs.remove(Number(user.id), id);
  }
}
