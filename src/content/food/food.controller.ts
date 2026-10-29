import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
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
  constructor(private readonly food: FoodService) {}

  // ── Categories ──
  @Get('food-categories')
  listCategories() {
    return this.food.listCategories();
  }

  @Post('food-categories')
  createCategory(@CurrentUser() user: AuthUser, @Body() dto: CreateFoodCategoryDto) {
    return this.food.createCategory(Number(user.id), dto);
  }

  @Patch('food-categories/:id')
  updateCategory(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateFoodCategoryDto,
  ) {
    return this.food.updateCategory(Number(user.id), id, dto);
  }

  @Delete('food-categories/:id')
  deleteCategory(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return this.food.deleteCategory(Number(user.id), id);
  }

  // ── Items ──
  @Get('food-items')
  listItems() {
    return this.food.listItems();
  }

  @Post('food-items')
  createItem(@CurrentUser() user: AuthUser, @Body() dto: CreateFoodItemDto) {
    return this.food.createItem(Number(user.id), dto);
  }

  @Patch('food-items/:id/availability')
  setAvailability(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: FoodAvailabilityDto,
  ) {
    return this.food.setItemAvailability(Number(user.id), id, dto.is_available);
  }

  @Patch('food-items/:id')
  updateItem(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateFoodItemDto,
  ) {
    return this.food.updateItem(Number(user.id), id, dto);
  }

  @Delete('food-items/:id')
  deleteItem(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return this.food.deleteItem(Number(user.id), id);
  }
}
