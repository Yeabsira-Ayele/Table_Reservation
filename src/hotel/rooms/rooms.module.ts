import { Module } from '@nestjs/common';
import { HotelRoomsController } from './hotel-rooms.controller.js';
import { HotelRoomsService } from './hotel-rooms.service.js';

@Module({
  controllers: [HotelRoomsController],
  providers: [HotelRoomsService],
})
export class RoomsModule {}
