import { Body, Controller, Get, Put } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import type { AuthUser } from '../content-utils.js';
import { UpdateRestaurantProfileDto } from '../dto/restaurant-profile.dto.js';
import { ProfileService } from './profile.service.js';

@Controller('admin/restaurant-profile')
export class ProfileController {
  constructor(private readonly profile: ProfileService) {}

  @Get()
  get() {
    return this.profile.getForAdmin();
  }

  @Put()
  update(@CurrentUser() user: AuthUser, @Body() dto: UpdateRestaurantProfileDto) {
    return this.profile.update(Number(user.id), dto);
  }
}
