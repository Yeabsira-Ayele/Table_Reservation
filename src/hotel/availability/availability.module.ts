import { Module } from '@nestjs/common';
import { HotelAvailabilityController } from './hotel-availability.controller.js';
import { HotelAvailabilityService } from './hotel-availability.service.js';

@Module({
  controllers: [HotelAvailabilityController],
  providers: [HotelAvailabilityService],
  exports: [HotelAvailabilityService],
})
export class AvailabilityModule {}
