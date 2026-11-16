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
  CreateHotelAmenityDto,
  ListHotelAmenitiesQueryDto,
  UpdateHotelAmenityDto,
} from './dto/hotel-amenity.dto.js';
import { HotelAmenitiesService } from './hotel-amenities.service.js';

type AuthUser = { id: string };

function adminId(user: AuthUser): number {
  const id = Number(user.id);
  if (!Number.isInteger(id)) {
    throw new BadRequestException('Authenticated admin id must be an integer');
  }
  return id;
}

@Controller('admin/hotel/amenities')
export class HotelAmenitiesController {
  constructor(private readonly amenities: HotelAmenitiesService) {}

  @Get()
  list(@Query() query: ListHotelAmenitiesQueryDto) {
    return this.amenities.list(query.includeInactive ?? false);
  }

  @Post()
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateHotelAmenityDto) {
    return this.amenities.create(adminId(user), dto);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: AuthUser,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateHotelAmenityDto,
  ) {
    return this.amenities.update(adminId(user), id, dto);
  }

  @Delete(':id')
  deactivate(@CurrentUser() user: AuthUser, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.amenities.deactivate(adminId(user), id);
  }
}
