import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Put,
  Query,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import {
  HotelGuestsQueryDto,
  UpdateHotelGuestDto,
  UpdateHotelGuestDetailsDto,
} from './dto/hotel-guest.dto.js';
import { HotelGuestsService } from './hotel-guests.service.js';

type AuthUser = { id: string };

function adminId(user: AuthUser): number {
  const id = Number(user.id);
  if (!Number.isInteger(id)) {
    throw new BadRequestException('Authenticated admin id must be an integer');
  }
  return id;
}

@Controller('admin/hotel/guests')
export class HotelGuestsController {
  constructor(private readonly guests: HotelGuestsService) {}

  @Get()
  list(@CurrentUser() user: AuthUser, @Query() query: HotelGuestsQueryDto) {
    return this.guests.list(adminId(user), query);
  }

  @Get(':id')
  get(@CurrentUser() user: AuthUser, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.guests.get(adminId(user), id);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: AuthUser,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateHotelGuestDto,
  ) {
    return this.guests.update(adminId(user), id, dto);
  }

  @Put(':id/details')
  updateDetails(
    @CurrentUser() user: AuthUser,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateHotelGuestDetailsDto,
  ) {
    return this.guests.updateDetails(adminId(user), id, dto);
  }
}
