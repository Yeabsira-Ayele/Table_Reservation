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
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import { CurrentUser } from '@nestjs/authentication';
import { PublicCacheInvalidationService } from '../../cache-invalidation/public-cache-invalidation.service.js';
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
  constructor(
    private readonly amenities: HotelAmenitiesService,
    private readonly publicCache: PublicCacheInvalidationService,
  ) {}

  @Get()
  list(@Query() query: ListHotelAmenitiesQueryDto) {
    return this.amenities.list(query.includeInactive ?? false);
  }

  @Post()
  create(
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateHotelAmenityDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.publicCache.afterSuccessfulWrite(['public:hotel-room-types'], response, () =>
      this.amenities.create(adminId(user), dto),
    );
  }

  @Patch(':id')
  update(
    @CurrentUser() user: AuthUser,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateHotelAmenityDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.publicCache.afterSuccessfulWrite(['public:hotel-room-types'], response, () =>
      this.amenities.update(adminId(user), id, dto),
    );
  }

  @Delete(':id')
  deactivate(
    @CurrentUser() user: AuthUser,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.publicCache.afterSuccessfulWrite(['public:hotel-room-types'], response, () =>
      this.amenities.deactivate(adminId(user), id),
    );
  }
}
