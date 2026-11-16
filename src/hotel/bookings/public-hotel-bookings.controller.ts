import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import {
  CreatePublicHotelBookingDto,
  PublicHotelAvailabilityDto,
  PublicHotelBookingIdentityDto,
} from './dto/hotel-booking.dto.js';
import { HotelBookingsService } from './hotel-bookings.service.js';

@UseGuards(ThrottlerGuard)
@Throttle({ default: { limit: 10, ttl: 60_000 } })
@Controller('hotel')
export class PublicHotelBookingsController {
  constructor(private readonly bookings: HotelBookingsService) {}

  @Public()
  @Post('availability')
  availability(@Body() dto: PublicHotelAvailabilityDto) {
    return this.bookings.publicAvailability(dto);
  }

  @Public()
  @Post('bookings')
  create(@Body() dto: CreatePublicHotelBookingDto) {
    return this.bookings.createPublic(dto);
  }

  @Public()
  @Post('bookings/lookup')
  lookup(@Body() dto: PublicHotelBookingIdentityDto) {
    return this.bookings.lookupPublic(dto);
  }

  @Public()
  @Post('bookings/cancel')
  cancel(@Body() dto: PublicHotelBookingIdentityDto) {
    return this.bookings.cancelPublic(dto);
  }
}
