import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import {
  CreateHotelRoomBlockDto,
  HotelAvailabilityCalendarQueryDto,
  HotelAvailabilityQueryDto,
  HotelReservationsByDateQueryDto,
  HotelRoomBlocksQueryDto,
} from './dto/availability.dto.js';
import { HotelAvailabilityService } from './hotel-availability.service.js';

type AuthUser = { id: string };

function adminId(user: AuthUser): number {
  const id = Number(user.id);
  if (!Number.isInteger(id)) {
    throw new BadRequestException('Authenticated admin id must be an integer');
  }
  return id;
}

@Controller('admin/hotel/availability')
export class HotelAvailabilityController {
  constructor(private readonly availability: HotelAvailabilityService) {}

  @Get()
  availableRooms(@Query() query: HotelAvailabilityQueryDto) {
    return this.availability.findAvailableRooms(query);
  }

  @Get('calendar')
  calendar(@Query() query: HotelAvailabilityCalendarQueryDto) {
    return this.availability.getCalendar(query.month);
  }

  @Post('blocks')
  createBlock(@CurrentUser() user: AuthUser, @Body() dto: CreateHotelRoomBlockDto) {
    return this.availability.createBlock(adminId(user), dto);
  }

  @Get('blocks')
  listBlocks(@Query() query: HotelRoomBlocksQueryDto) {
    return this.availability.listBlocks(query);
  }

  @Delete('blocks/:id')
  deleteBlock(@CurrentUser() user: AuthUser, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.availability.deleteBlock(adminId(user), id);
  }

  @Get('arrivals')
  arrivals(@Query() query: HotelReservationsByDateQueryDto) {
    return this.availability.arrivals(query.date);
  }

  @Get('departures')
  departures(@Query() query: HotelReservationsByDateQueryDto) {
    return this.availability.departures(query.date);
  }
}
