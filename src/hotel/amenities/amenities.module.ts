import { Module } from '@nestjs/common';
import { PublicCacheInvalidationModule } from '../../cache-invalidation/public-cache-invalidation.module.js';
import { HotelAmenitiesController } from './hotel-amenities.controller.js';
import { HotelAmenitiesService } from './hotel-amenities.service.js';

@Module({
  imports: [PublicCacheInvalidationModule],
  controllers: [HotelAmenitiesController],
  providers: [HotelAmenitiesService],
})
export class AmenitiesModule {}
