import { Module } from '@nestjs/common';
import { HotelGuestsController } from './hotel-guests.controller.js';
import { HotelGuestsService } from './hotel-guests.service.js';

@Module({
  controllers: [HotelGuestsController],
  providers: [HotelGuestsService],
})
export class GuestsModule {}
