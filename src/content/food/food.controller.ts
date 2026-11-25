import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Res } from '@nestjs/common';
import type { Response } from 'express';
import { CurrentUser } from '@nestjs/authentication';
import { PublicCacheInvalidationService } from '../../cache-invalidation/public-cache-invalidation.service.js';
import {
  CreateFoodCategoryDto,
  CreateFoodItemDto,
  FoodAvailabilityDto,
  UpdateFoodCategoryDto,
  UpdateFoodItemDto,
} from '../dto/food.dto.js';
import type { AuthUser } from '../content-utils.js';
import { FoodService } from './food.service.js';

// No @Public(): every route needs a signed-in admin; writes also need owner/admin (checked in the service).
@Controller('admin')
export class FoodController {
  constructor(
    private readonly food: FoodService,
    private readonly publicCache: PublicCacheInvalidationService,
  ) {}

  // ── Categories ──
  @Get('food-categories')
  listCategories() {
    return this.food.listCategories();
  }

  @Post('food-categories')
  createCategory(
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateFoodCategoryDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.publicCache.afterSuccessfulWrite(['public:menu'], response, () =>
      this.food.createCategory(Number(user.id), dto),
    );
  }

  @Patch('food-categories/:id')
  updateCategory(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateFoodCategoryDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.publicCache.afterSuccessfulWrite(['public:menu'], response, () =>
      this.food.updateCategory(Number(user.id), id, dto),
    );
  }

  @Delete('food-categories/:id')
  deleteCategory(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.publicCache.afterSuccessfulWrite(['public:menu'], response, () =>
      this.food.deleteCategory(Number(user.id), id),
    );
  }

  // ── Items ──
  @Get('food-items')
  listItems() {
    return this.food.listItems();
  }

  @Post('food-items')
  createItem(
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateFoodItemDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.publicCache.afterSuccessfulWrite(['public:menu'], response, () =>
      this.food.createItem(Number(user.id), dto),
    (item) => item.is_available ? [{ type: 'food-item', id: item.food_id }] : [],
    );
  }

  @Patch('food-items/:id/availability')
  setAvailability(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: FoodAvailabilityDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.publicCache.afterSuccessfulWrite(['public:menu'], response, () =>
      this.food.setItemAvailability(Number(user.id), id, dto.is_available),
    (item) => item.is_available ? [{ type: 'food-item', id: item.food_id }] : [],
    );
  }

  @Patch('food-items/:id')
  updateItem(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateFoodItemDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.publicCache.afterSuccessfulWrite(['public:menu'], response, () =>
      this.food.updateItem(Number(user.id), id, dto),
    (item) => item.is_available ? [{ type: 'food-item', id: item.food_id }] : [],
    );
  }

  @Delete('food-items/:id')
  deleteItem(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.publicCache.afterSuccessfulWrite(['public:menu'], response, () =>
      this.food.deleteItem(Number(user.id), id),
    );
  }
}
