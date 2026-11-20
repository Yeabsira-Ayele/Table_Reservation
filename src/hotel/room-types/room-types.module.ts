import { Module } from '@nestjs/common';
import { PublicCacheInvalidationModule } from '../../cache-invalidation/public-cache-invalidation.module.js';
import { HotelRoomTypesController } from './hotel-room-types.controller.js';
import { HotelRoomTypesService } from './hotel-room-types.service.js';
import { HotelRoomTypeStorageService } from './hotel-room-type-storage.service.js';
import { PublicRoomTypesController } from './public-room-types.controller.js';

@Module({
  imports: [PublicCacheInvalidationModule],
  controllers: [HotelRoomTypesController, PublicRoomTypesController],
  providers: [HotelRoomTypesService, HotelRoomTypeStorageService],
})
export class RoomTypesModule {}
