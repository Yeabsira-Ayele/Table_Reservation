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
  Put,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import type { Response } from 'express';
import { CurrentUser } from '@nestjs/authentication';
import { PublicCacheInvalidationService } from '../../cache-invalidation/public-cache-invalidation.service.js';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ALLOWED_IMAGE_MIME,
  MAX_IMAGE_BYTES,
  type ImageUpload,
} from '../../content/uploads/image-validation.js';
import {
  CreateHotelRoomTypeDto,
  ReorderHotelRoomTypeImagesDto,
  ReplaceHotelRoomTypeAmenitiesDto,
  UpdateHotelRoomTypeDto,
} from './dto/room-type.dto.js';
import { HotelRoomTypesService } from './hotel-room-types.service.js';

type AuthUser = { id: string };

function adminId(user: AuthUser): number {
  const id = Number(user.id);
  if (!Number.isInteger(id)) {
    throw new BadRequestException('Authenticated admin id must be an integer');
  }
  return id;
}

@Controller('admin/hotel/room-types')
export class HotelRoomTypesController {
  constructor(
    private readonly roomTypes: HotelRoomTypesService,
    private readonly publicCache: PublicCacheInvalidationService,
  ) {}

  @Get()
  list() {
    return this.roomTypes.listAdmin();
  }

  @Get(':id')
  get(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.roomTypes.getAdmin(id);
  }

  @Post()
  create(
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateHotelRoomTypeDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.publicCache.afterSuccessfulWrite(['public:hotel-room-types'], response, () =>
      this.roomTypes.create(adminId(user), dto),
    );
  }

  @Patch(':id')
  update(
    @CurrentUser() user: AuthUser,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateHotelRoomTypeDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.publicCache.afterSuccessfulWrite(['public:hotel-room-types'], response, () =>
      this.roomTypes.update(adminId(user), id, dto),
    );
  }

  @Put(':id/amenities')
  replaceAmenities(
    @CurrentUser() user: AuthUser,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: ReplaceHotelRoomTypeAmenitiesDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.publicCache.afterSuccessfulWrite(['public:hotel-room-types'], response, () =>
      this.roomTypes.replaceAmenities(adminId(user), id, dto),
    );
  }

  @Post(':id/images')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_IMAGE_BYTES, files: 1 },
      fileFilter: (_request, file, callback) =>
        (ALLOWED_IMAGE_MIME as readonly string[]).includes(file.mimetype)
          ? callback(null, true)
          : callback(new BadRequestException('Only JPEG, PNG or WebP images are allowed'), false),
    }),
  )
  uploadImage(
    @CurrentUser() user: AuthUser,
    @Param('id', new ParseUUIDPipe()) id: string,
    @UploadedFile() file: ImageUpload | undefined,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.publicCache.afterSuccessfulWrite(['public:hotel-room-types'], response, () =>
      this.roomTypes.addImage(adminId(user), id, file),
    () => [{ type: 'hotel-room-type', id }],
    );
  }

  @Delete(':id/images/:imageId')
  deleteImage(
    @CurrentUser() user: AuthUser,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Param('imageId', new ParseUUIDPipe()) imageId: string,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.publicCache.afterSuccessfulWrite(['public:hotel-room-types'], response, () =>
      this.roomTypes.deleteImage(adminId(user), id, imageId),
    () => [{ type: 'hotel-room-type', id }],
    );
  }

  @Patch(':id/images/reorder')
  reorderImages(
    @CurrentUser() user: AuthUser,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: ReorderHotelRoomTypeImagesDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.publicCache.afterSuccessfulWrite(['public:hotel-room-types'], response, () =>
      this.roomTypes.reorderImages(adminId(user), id, dto.imageIds),
    () => [{ type: 'hotel-room-type', id }],
    );
  }
}
