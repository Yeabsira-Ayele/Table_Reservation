import {
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { FileInterceptor } from '@nestjs/platform-express';
import { IsIn } from 'class-validator';
import { CloudinaryService, IMAGE_FOLDERS, type ImageFolder } from '../cloudinary/cloudinary.service.js';
import { ContentAccessService } from '../content-access.service.js';
import type { AuthUser } from '../content-utils.js';
import { ALLOWED_IMAGE_MIME, MAX_IMAGE_BYTES, assertValidImage, type ImageUpload } from './image-validation.js';

export class UploadImageDto {
  @IsIn(IMAGE_FOLDERS)
  folder: ImageFolder;
}

// Not @Public(): the global session guard rejects anonymous callers, and the role
// check below limits uploads to owners and admins.
@Controller('admin/uploads')
export class UploadsController {
  constructor(
    private readonly cloudinary: CloudinaryService,
    private readonly access: ContentAccessService,
  ) {}

  // multipart/form-data: file=<image>, folder=food|chefs|profile|testimonials
  @Post('images')
  @HttpCode(201)
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: MAX_IMAGE_BYTES, files: 1 },
      fileFilter: (_req, file, cb) =>
        (ALLOWED_IMAGE_MIME as readonly string[]).includes(file.mimetype)
          ? cb(null, true)
          : cb(new BadRequestException('Only JPEG, PNG or WebP images are allowed'), false),
    }),
  )
  async uploadImage(
    @CurrentUser() user: AuthUser,
    @UploadedFile() file: ImageUpload | undefined,
    @Body() dto: UploadImageDto,
  ) {
    await this.access.assertCanManage(Number(user.id));
    assertValidImage(file);
    return this.cloudinary.upload(file!.buffer, dto.folder);
  }
}
