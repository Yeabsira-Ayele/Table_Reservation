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
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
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
  constructor(private readonly roomTypes: HotelRoomTypesService) {}

  @Get()
  list() {
    return this.roomTypes.listAdmin();
  }

  @Get(':id')
  get(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.roomTypes.getAdmin(id);
  }

  @Post()
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateHotelRoomTypeDto) {
    return this.roomTypes.create(adminId(user), dto);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: AuthUser,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateHotelRoomTypeDto,
  ) {
    return this.roomTypes.update(adminId(user), id, dto);
  }

  @Put(':id/amenities')
  replaceAmenities(
    @CurrentUser() user: AuthUser,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: ReplaceHotelRoomTypeAmenitiesDto,
  ) {
    return this.roomTypes.replaceAmenities(adminId(user), id, dto);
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
  ) {
    return this.roomTypes.addImage(adminId(user), id, file);
  }

  @Delete(':id/images/:imageId')
  deleteImage(
    @CurrentUser() user: AuthUser,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Param('imageId', new ParseUUIDPipe()) imageId: string,
  ) {
    return this.roomTypes.deleteImage(adminId(user), id, imageId);
  }

  @Patch(':id/images/reorder')
  reorderImages(
    @CurrentUser() user: AuthUser,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: ReorderHotelRoomTypeImagesDto,
  ) {
    return this.roomTypes.reorderImages(adminId(user), id, dto.imageIds);
  }
}
