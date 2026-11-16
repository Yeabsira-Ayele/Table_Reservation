import { Module } from '@nestjs/common';
import { HotelDashboardController } from './hotel-dashboard.controller.js';
import { HotelDashboardService } from './hotel-dashboard.service.js';

@Module({
  controllers: [HotelDashboardController],
  providers: [HotelDashboardService],
})
export class DashboardModule {}
