import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { PublicHotelRoomTypesQueryDto } from './dto/room-type.dto.js';
import { HotelRoomTypesService } from './hotel-room-types.service.js';

@Controller('hotel/room-types')
export class PublicRoomTypesController {
  constructor(private readonly roomTypes: HotelRoomTypesService) {}

  @Public()
  @Get()
  list(@Query() query: PublicHotelRoomTypesQueryDto) {
    return this.roomTypes.listPublic(query.amenityIds, query.limit);
  }

  @Public()
  @Get(':id')
  get(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.roomTypes.getPublic(id);
  }
}
