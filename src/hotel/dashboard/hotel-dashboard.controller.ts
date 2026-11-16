import { BadRequestException, Controller, Get, Query } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { HotelDashboardQueryDto } from './dto/hotel-dashboard.dto.js';
import { HotelDashboardService } from './hotel-dashboard.service.js';

type AuthUser = { id: string };

function adminId(user: AuthUser): number {
  const id = Number(user.id);
  if (!Number.isInteger(id)) {
    throw new BadRequestException('Authenticated admin id must be an integer');
  }
  return id;
}

@Controller('admin/hotel/dashboard')
export class HotelDashboardController {
  constructor(private readonly dashboard: HotelDashboardService) {}

  @Get()
  getDashboard(
    @CurrentUser() user: AuthUser,
    @Query() query: HotelDashboardQueryDto,
  ) {
    return this.dashboard.getDashboard(adminId(user), query.days);
  }
}
