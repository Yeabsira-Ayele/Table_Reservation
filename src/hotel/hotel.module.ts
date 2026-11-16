import { Module } from '@nestjs/common';
import { AmenitiesModule } from './amenities/amenities.module.js';
import { RoomTypesModule } from './room-types/room-types.module.js';
import { RoomsModule } from './rooms/rooms.module.js';
import { AvailabilityModule } from './availability/availability.module.js';
import { BookingsModule } from './bookings/bookings.module.js';
import { GuestsModule } from './guests/guests.module.js';
import { DashboardModule } from './dashboard/dashboard.module.js';

@Module({
  imports: [
    AmenitiesModule,
    RoomTypesModule,
    RoomsModule,
    AvailabilityModule,
    BookingsModule,
    GuestsModule,
    DashboardModule,
  ],
})
export class HotelModule {}
