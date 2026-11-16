import { Module } from '@nestjs/common';
import { HotelAmenitiesController } from './hotel-amenities.controller.js';
import { HotelAmenitiesService } from './hotel-amenities.service.js';

@Module({
  controllers: [HotelAmenitiesController],
  providers: [HotelAmenitiesService],
})
export class AmenitiesModule {}
