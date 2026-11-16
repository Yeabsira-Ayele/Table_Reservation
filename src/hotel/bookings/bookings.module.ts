import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { AvailabilityModule } from '../availability/availability.module.js';
import { HotelBookingsController } from './hotel-bookings.controller.js';
import { HotelBookingsService } from './hotel-bookings.service.js';
import { PublicHotelBookingsController } from './public-hotel-bookings.controller.js';

@Module({
  imports: [
    AvailabilityModule,
    ThrottlerModule.forRoot([{ name: 'default', ttl: 60_000, limit: 10 }]),
  ],
  controllers: [HotelBookingsController, PublicHotelBookingsController],
  providers: [HotelBookingsService],
})
export class BookingsModule {}
