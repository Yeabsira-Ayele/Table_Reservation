import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { AdminRole, Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import {
  assertValidImage,
  type ImageUpload,
} from '../../content/uploads/image-validation.js';
import {
  CreateHotelRoomTypeDto,
  ReplaceHotelRoomTypeAmenitiesDto,
  UpdateHotelRoomTypeDto,
} from './dto/room-type.dto.js';
import { HotelRoomTypeStorageService } from './hotel-room-type-storage.service.js';
import { publicRoomTypeWhere } from './public-room-type-visibility.js';

const ROOM_TYPE_NOT_FOUND = 'Hotel room type not found';
const IMAGE_NOT_FOUND = 'Room type image not found';
const DUPLICATE_ROOM_TYPE = 'A room type with that name already exists';
const MAX_ROOM_TYPE_IMAGES = 5;

@Injectable()
export class HotelRoomTypesService {
  private readonly logger = new Logger(HotelRoomTypesService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: HotelRoomTypeStorageService,
  ) {}

  async listAdmin() {
    const rows = await this.prisma.roomType.findMany({
      orderBy: { name: 'asc' },
      include: {
        images: {
          orderBy: { sortOrder: 'asc' },
          take: 1,
          select: { id: true, url: true, sortOrder: true },
        },
        amenities: { include: { amenity: true } },
        _count: { select: { rooms: true, images: true } },
      },
    });
    return rows.map(({ basePrice, images, amenities, _count, ...roomType }) => ({
      ...roomType,
      basePrice: basePrice.toFixed(2),
      coverImage: images[0] ?? null,
      amenities: amenities.map(({ amenity }) => amenity),
      roomCount: _count.rooms,
      hasImages: _count.images > 0,
    }));
  }

  async getAdmin(id: string) {
    const roomType = await this.prisma.roomType.findUnique({
      where: { id },
      include: {
        images: {
          orderBy: { sortOrder: 'asc' },
          select: { id: true, url: true, publicId: true, sortOrder: true },
        },
        amenities: { include: { amenity: true } },
        _count: { select: { rooms: true, images: true } },
      },
    });
    if (!roomType) throw new NotFoundException(ROOM_TYPE_NOT_FOUND);
    const { basePrice, amenities, _count, ...details } = roomType;
    return {
      ...details,
      basePrice: basePrice.toFixed(2),
      amenities: amenities.map(({ amenity }) => amenity),
      roomCount: _count.rooms,
      hasImages: _count.images > 0,
    };
  }

  async listPublic(amenityIds: string[] = [], limit?: number) {
    const where = publicRoomTypeWhere(
      amenityIds.length
        ? {
          AND: amenityIds.map((amenityId) => ({
            amenities: {
              some: { amenityId, amenity: { isActive: true } },
            },
          })),
        }
        : {},
    );
    const rows = await this.prisma.roomType.findMany({
      where,
      orderBy: { name: 'asc' },
      ...(limit === undefined ? {} : { take: limit }),
      select: {
        id: true,
        name: true,
        description: true,
        maxAdults: true,
        maxChildren: true,
        basePrice: true,
        images: {
          orderBy: { sortOrder: 'asc' },
          take: 1,
          select: { id: true, url: true, sortOrder: true },
        },
        amenities: {
          where: { amenity: { isActive: true } },
          select: {
            amenity: { select: { id: true, name: true, icon: true } },
          },
        },
      },
    });
    return rows.map(({ basePrice, maxAdults, maxChildren, images, amenities, ...roomType }) => ({
      ...roomType,
      basePrice: basePrice.toFixed(2),
      capacity: { maxAdults, maxChildren },
      coverImage: images[0] ?? null,
      amenities: amenities.map(({ amenity }) => amenity),
    }));
  }

  async getPublic(id: string) {
    const roomType = await this.prisma.roomType.findFirst({
      where: publicRoomTypeWhere({ id }),
      select: {
        id: true,
        name: true,
        description: true,
        maxAdults: true,
        maxChildren: true,
        basePrice: true,
        images: {
          orderBy: { sortOrder: 'asc' },
          select: { id: true, url: true, sortOrder: true },
        },
        amenities: {
          where: { amenity: { isActive: true } },
          select: {
            amenity: { select: { id: true, name: true, icon: true } },
          },
        },
      },
    });
    if (!roomType) throw new NotFoundException(ROOM_TYPE_NOT_FOUND);
    const { basePrice, maxAdults, maxChildren, amenities, ...details } = roomType;
    return {
      ...details,
      basePrice: basePrice.toFixed(2),
      capacity: { maxAdults, maxChildren },
      amenities: amenities.map(({ amenity }) => amenity),
    };
  }

  async create(adminId: number, dto: CreateHotelRoomTypeDto) {
    await this.assertCanManage(adminId);
    const name = dto.name.trim();
    await this.assertNameAvailable(name);
    try {
      return await this.prisma.$transaction(async (tx) => {
        const roomType = await tx.roomType.create({
          data: {
            name,
            description: dto.description ?? null,
            maxAdults: dto.maxAdults,
            maxChildren: dto.maxChildren ?? 0,
            basePrice: new Prisma.Decimal(dto.basePrice),
          },
        });
        await this.audit(tx, adminId, 'hotel_room_type.create', roomType.id, {
          name: roomType.name,
          description: roomType.description,
          maxAdults: roomType.maxAdults,
          maxChildren: roomType.maxChildren,
          basePrice: roomType.basePrice.toFixed(2),
        });
        return this.presentRoomType(roomType);
      });
    } catch (error) {
      if (this.isPrismaError(error, 'P2002')) {
        throw new ConflictException(DUPLICATE_ROOM_TYPE);
      }
      throw error;
    }
  }

  async update(adminId: number, id: string, dto: UpdateHotelRoomTypeDto) {
    await this.assertCanManage(adminId);
    const existing = await this.prisma.roomType.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException(ROOM_TYPE_NOT_FOUND);

    const data: Prisma.RoomTypeUpdateInput = {};
    if (dto.name !== undefined) {
      const name = dto.name.trim();
      await this.assertNameAvailable(name, id);
      data.name = name;
    }
    if (dto.description !== undefined) data.description = dto.description;
    if (dto.maxAdults !== undefined) data.maxAdults = dto.maxAdults;
    if (dto.maxChildren !== undefined) data.maxChildren = dto.maxChildren;
    if (dto.basePrice !== undefined) data.basePrice = new Prisma.Decimal(dto.basePrice);
    if (!Object.keys(data).length) return this.presentRoomType(existing);

    try {
      return await this.prisma.$transaction(async (tx) => {
        const roomType = await tx.roomType.update({ where: { id }, data });
        await this.audit(tx, adminId, 'hotel_room_type.update', id, {
          before: this.roomTypeAuditValues(existing),
          after: this.roomTypeAuditValues(roomType),
        });
        return this.presentRoomType(roomType);
      });
    } catch (error) {
      if (this.isPrismaError(error, 'P2002')) {
        throw new ConflictException(DUPLICATE_ROOM_TYPE);
      }
      throw error;
    }
  }

  async replaceAmenities(
    adminId: number,
    roomTypeId: string,
    dto: ReplaceHotelRoomTypeAmenitiesDto,
  ) {
    await this.assertCanManage(adminId);
    return this.prisma.$transaction(async (tx) => {
      const roomType = await tx.roomType.findUnique({
        where: { id: roomTypeId },
        select: { id: true },
      });
      if (!roomType) throw new NotFoundException(ROOM_TYPE_NOT_FOUND);

      const amenities = await tx.amenity.findMany({
        where: { id: { in: dto.amenityIds } },
        select: { id: true },
      });
      if (amenities.length !== dto.amenityIds.length) {
        throw new BadRequestException('All amenityIds must refer to existing hotel amenities');
      }
      const before = await tx.roomTypeAmenity.findMany({
        where: { roomTypeId },
        select: { amenityId: true },
      });
      await tx.roomTypeAmenity.deleteMany({ where: { roomTypeId } });
      if (dto.amenityIds.length) {
        await tx.roomTypeAmenity.createMany({
          data: dto.amenityIds.map((amenityId) => ({ roomTypeId, amenityId })),
        });
      }
      await this.audit(tx, adminId, 'hotel_room_type.amenities.replace', roomTypeId, {
        before: before.map(({ amenityId }) => amenityId),
        after: dto.amenityIds,
      });
      return tx.roomTypeAmenity.findMany({
        where: { roomTypeId },
        include: { amenity: true },
      });
    });
  }

  async addImage(adminId: number, roomTypeId: string, file: ImageUpload | undefined) {
    await this.assertCanManage(adminId);
    assertValidImage(file);
    const roomType = await this.prisma.roomType.findUnique({
      where: { id: roomTypeId },
      select: { id: true },
    });
    if (!roomType) throw new NotFoundException(ROOM_TYPE_NOT_FOUND);

    const uploaded = await this.storage.upload(file!.buffer);
    try {
      return await this.prisma.$transaction(
        async (tx) => {
          await this.lockRoomTypeImages(tx, roomTypeId);
          const count = await tx.roomTypeImage.count({ where: { roomTypeId } });
          if (count >= MAX_ROOM_TYPE_IMAGES) {
            throw new ConflictException('A room type can have at most 5 images');
          }
          const image = await tx.roomTypeImage.create({
            data: {
              roomTypeId,
              url: uploaded.url,
              publicId: uploaded.publicId,
              sortOrder: count,
            },
            select: { id: true, url: true, sortOrder: true },
          });
          await this.audit(tx, adminId, 'hotel_room_type.image.add', image.id, {
            roomTypeId,
            publicId: uploaded.publicId,
          });
          return image;
        },
      );
    } catch (error) {
      await this.storage.delete(uploaded.publicId);
      if (this.isPrismaError(error, 'P2034')) {
        throw new ConflictException('Room type images changed concurrently; retry the upload');
      }
      throw error;
    }
  }

  async deleteImage(adminId: number, roomTypeId: string, imageId: string) {
    await this.assertCanManage(adminId);
    const deletedImage = await this.prisma.$transaction(async (tx) => {
      await this.lockRoomTypeImages(tx, roomTypeId);
      const image = await tx.roomTypeImage.findFirst({
        where: { id: imageId, roomTypeId },
        select: { id: true, publicId: true, sortOrder: true },
      });
      if (!image) throw new NotFoundException(IMAGE_NOT_FOUND);
      const count = await tx.roomTypeImage.count({ where: { roomTypeId } });
      if (count <= 1) {
        throw new ConflictException('A room type must keep at least one image');
      }

      await tx.roomTypeImage.delete({ where: { id: imageId } });
      const remaining = await tx.roomTypeImage.findMany({
        where: { roomTypeId },
        orderBy: { sortOrder: 'asc' },
        select: { id: true },
      });
      for (const [sortOrder, remainingImage] of remaining.entries()) {
        await tx.roomTypeImage.update({
          where: { id: remainingImage.id },
          data: { sortOrder },
        });
      }
      await this.audit(tx, adminId, 'hotel_room_type.image.delete', imageId, {
        roomTypeId,
        publicId: image.publicId,
      });
      return { publicId: image.publicId, response: { id: imageId, deleted: true } };
    });

    try {
      await this.storage.delete(deletedImage.publicId);
    } catch {
      this.logger.error(
        `Deleted room type image from the database, but cloud deletion failed: ${deletedImage.publicId}`,
      );
    }
    return deletedImage.response;
  }

  async reorderImages(
    adminId: number,
    roomTypeId: string,
    imageIds: string[],
  ) {
    await this.assertCanManage(adminId);
    return this.prisma.$transaction(async (tx) => {
      await this.lockRoomTypeImages(tx, roomTypeId);
      const existing = await tx.roomTypeImage.findMany({
        where: { roomTypeId },
        select: { id: true },
      });
      const existingIds = new Set(existing.map(({ id }) => id));
      if (
        imageIds.length !== existingIds.size ||
        imageIds.some((imageId) => !existingIds.has(imageId))
      ) {
        throw new BadRequestException(
          'imageIds must contain every image for the room type exactly once',
        );
      }

      for (const [sortOrder, imageId] of imageIds.entries()) {
        await tx.roomTypeImage.update({
          where: { id: imageId },
          data: { sortOrder },
        });
      }
      await this.audit(tx, adminId, 'hotel_room_type.images.reorder', roomTypeId, {
        imageIds,
      });
      return tx.roomTypeImage.findMany({
        where: { roomTypeId },
        orderBy: { sortOrder: 'asc' },
        select: { id: true, url: true, sortOrder: true },
      });
    });
  }

  private async assertCanManage(adminId: number) {
    if (!Number.isInteger(adminId)) {
      throw new BadRequestException('Authenticated admin id must be an integer');
    }
    const admin = await this.prisma.admin.findUnique({
      where: { admin_id: adminId },
      select: { role: true, is_active: true },
    });
    if (!admin?.is_active) {
      throw new ForbiddenException('This admin account is not active');
    }
    if (admin.role !== AdminRole.owner && admin.role !== AdminRole.admin) {
      throw new ForbiddenException('Only owners and admins can manage room types');
    }
  }

  private async assertNameAvailable(name: string, exceptId?: string) {
    const duplicate = await this.prisma.roomType.findFirst({
      where: {
        name: { equals: name, mode: 'insensitive' },
        ...(exceptId ? { NOT: { id: exceptId } } : {}),
      },
      select: { id: true },
    });
    if (duplicate) throw new ConflictException(DUPLICATE_ROOM_TYPE);
  }

  private async lockRoomTypeImages(tx: Prisma.TransactionClient, roomTypeId: string) {
    const locked = await tx.$queryRaw<{ id: string }[]>`
      SELECT id FROM room_types WHERE id = ${roomTypeId}::uuid FOR UPDATE
    `;
    if (!locked.length) throw new NotFoundException(ROOM_TYPE_NOT_FOUND);
  }

  private presentRoomType<T extends { basePrice: Prisma.Decimal }>(roomType: T) {
    return { ...roomType, basePrice: roomType.basePrice.toFixed(2) };
  }

  private roomTypeAuditValues(roomType: {
    name: string;
    description: string | null;
    maxAdults: number;
    maxChildren: number;
    basePrice: Prisma.Decimal;
  }) {
    return {
      name: roomType.name,
      description: roomType.description,
      maxAdults: roomType.maxAdults,
      maxChildren: roomType.maxChildren,
      basePrice: roomType.basePrice.toFixed(2),
    };
  }

  private audit(
    tx: Prisma.TransactionClient,
    adminId: number,
    action: string,
    entityId: string,
    diff: Prisma.InputJsonValue,
  ) {
    return tx.auditLog.create({
      data: {
        admin_id: adminId,
        action,
        entity: 'RoomType',
        entity_id: entityId,
        diff,
      },
    });
  }

  private isPrismaError(error: unknown, code: string): boolean {
    return error instanceof Prisma.PrismaClientKnownRequestError && error.code === code;
  }
}
