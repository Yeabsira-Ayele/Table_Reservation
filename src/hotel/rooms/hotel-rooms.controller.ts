import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import {
  CreateHotelRoomDto,
  HotelRoomsQueryDto,
  UpdateHotelRoomDto,
  UpdateHotelRoomStatusDto,
} from './dto/hotel-room.dto.js';
import { HotelRoomsService } from './hotel-rooms.service.js';

type AuthUser = { id: string };

function adminId(user: AuthUser): number {
  const id = Number(user.id);
  if (!Number.isInteger(id)) {
    throw new BadRequestException('Authenticated admin id must be an integer');
  }
  return id;
}

@Controller('admin/hotel/rooms')
export class HotelRoomsController {
  constructor(private readonly rooms: HotelRoomsService) {}

  @Get()
  list(@Query() query: HotelRoomsQueryDto) {
    return this.rooms.list(query);
  }

  @Get(':id')
  get(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.rooms.get(id);
  }

  @Post()
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateHotelRoomDto) {
    return this.rooms.create(adminId(user), dto);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: AuthUser,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateHotelRoomDto,
  ) {
    return this.rooms.update(adminId(user), id, dto);
  }

  @Patch(':id/status')
  updateStatus(
    @CurrentUser() user: AuthUser,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateHotelRoomStatusDto,
  ) {
    return this.rooms.updateStatus(adminId(user), id, dto.status);
  }

  @Delete(':id')
  delete(@CurrentUser() user: AuthUser, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.rooms.delete(adminId(user), id);
  }
}
