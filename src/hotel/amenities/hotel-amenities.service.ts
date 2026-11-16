import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AdminRole, Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import {
  CreateHotelAmenityDto,
  UpdateHotelAmenityDto,
} from './dto/hotel-amenity.dto.js';

const AMENITY_NOT_FOUND = 'Hotel amenity not found';
const DUPLICATE_AMENITY = 'A hotel amenity with that name already exists';

@Injectable()
export class HotelAmenitiesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(includeInactive = false) {
    return this.prisma.amenity.findMany({
      where: includeInactive ? undefined : { isActive: true },
      orderBy: { name: 'asc' },
    });
  }

  async create(adminId: number, dto: CreateHotelAmenityDto) {
    await this.assertCanManage(adminId);
    const name = dto.name.trim();
    await this.assertNameAvailable(name);
    try {
      return await this.prisma.$transaction(async (tx) => {
        const amenity = await tx.amenity.create({
          data: { name, icon: dto.icon ?? null },
        });
        await this.audit(tx, adminId, 'hotel_amenity.create', amenity.id, {
          name: amenity.name,
          icon: amenity.icon,
        });
        return amenity;
      });
    } catch (error) {
      if (this.isPrismaError(error, 'P2002')) {
        throw new ConflictException(DUPLICATE_AMENITY);
      }
      throw error;
    }
  }

  async update(adminId: number, id: string, dto: UpdateHotelAmenityDto) {
    await this.assertCanManage(adminId);
    const existing = await this.prisma.amenity.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException(AMENITY_NOT_FOUND);

    const data: Prisma.AmenityUpdateInput = {};
    if (dto.name !== undefined) {
      const name = dto.name.trim();
      data.name = name;
      await this.assertNameAvailable(name, id);
    }
    if (dto.icon !== undefined) data.icon = dto.icon;
    if (dto.isActive !== undefined) data.isActive = dto.isActive;
    if (!Object.keys(data).length) return existing;

    try {
      return await this.prisma.$transaction(async (tx) => {
        const amenity = await tx.amenity.update({ where: { id }, data });
        await this.audit(tx, adminId, 'hotel_amenity.update', id, {
          before: {
            name: existing.name,
            icon: existing.icon,
            isActive: existing.isActive,
          },
          after: {
            name: amenity.name,
            icon: amenity.icon,
            isActive: amenity.isActive,
          },
        });
        return amenity;
      });
    } catch (error) {
      if (this.isPrismaError(error, 'P2002')) {
        throw new ConflictException(DUPLICATE_AMENITY);
      }
      throw error;
    }
  }

  async deactivate(adminId: number, id: string) {
    await this.assertCanManage(adminId);
    const existing = await this.prisma.amenity.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException(AMENITY_NOT_FOUND);
    if (!existing.isActive) return existing;

    return this.prisma.$transaction(async (tx) => {
      const amenity = await tx.amenity.update({
        where: { id },
        data: { isActive: false },
      });
      await this.audit(tx, adminId, 'hotel_amenity.deactivate', id, {
        before: { isActive: existing.isActive },
        after: { isActive: amenity.isActive },
      });
      return amenity;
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
      throw new ForbiddenException('Only owners and admins can manage hotel amenities');
    }
  }

  private async assertNameAvailable(name: string, exceptId?: string) {
    const duplicate = await this.prisma.amenity.findFirst({
      where: {
        name: { equals: name, mode: 'insensitive' },
        ...(exceptId ? { NOT: { id: exceptId } } : {}),
      },
      select: { id: true },
    });
    if (duplicate) throw new ConflictException(DUPLICATE_AMENITY);
  }

  private audit(
    tx: Prisma.TransactionClient,
    adminId: number,
    action: string,
    id: string,
    diff: Prisma.InputJsonValue,
  ) {
    return tx.auditLog.create({
      data: {
        admin_id: adminId,
        action,
        entity: 'Amenity',
        entity_id: id,
        diff,
      },
    });
  }

  private isPrismaError(error: unknown, code: string): boolean {
    return error instanceof Prisma.PrismaClientKnownRequestError && error.code === code;
  }
}
