import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import {
  CreateHotelBookingDto,
  HotelBookingsQueryDto,
  SetHotelBookingGuestsDto,
  UpdateHotelBookingDto,
  UpdateHotelBookingStatusDto,
} from './dto/hotel-booking.dto.js';
import { HotelBookingsService } from './hotel-bookings.service.js';

type AuthUser = { id: string };

function adminId(user: AuthUser): number {
  const id = Number(user.id);
  if (!Number.isInteger(id)) {
    throw new BadRequestException('Authenticated admin id must be an integer');
  }
  return id;
}

@Controller('admin/hotel/bookings')
export class HotelBookingsController {
  constructor(private readonly bookings: HotelBookingsService) {}

  @Get()
  list(@Query() query: HotelBookingsQueryDto) {
    return this.bookings.list(query);
  }

  @Get(':id')
  get(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.bookings.get(id);
  }

  @Post()
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateHotelBookingDto) {
    return this.bookings.create(adminId(user), dto);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: AuthUser,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateHotelBookingDto,
  ) {
    return this.bookings.update(adminId(user), id, dto);
  }

  @Patch(':id/status')
  updateStatus(
    @CurrentUser() user: AuthUser,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateHotelBookingStatusDto,
  ) {
    return this.bookings.updateStatus(adminId(user), id, dto.status);
  }

  @Post(':id/confirm')
  confirm(@CurrentUser() user: AuthUser, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.bookings.confirm(adminId(user), id);
  }

  @Post(':id/cancel')
  cancel(@CurrentUser() user: AuthUser, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.bookings.cancel(adminId(user), id);
  }

  @Post(':id/check-in')
  checkIn(@CurrentUser() user: AuthUser, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.bookings.checkIn(adminId(user), id);
  }

  @Post(':id/check-out')
  checkOut(@CurrentUser() user: AuthUser, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.bookings.checkOut(adminId(user), id);
  }

  @Put(':id/guests')
  setGuests(
    @CurrentUser() user: AuthUser,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: SetHotelBookingGuestsDto,
  ) {
    return this.bookings.setGuests(adminId(user), id, dto);
  }
}
