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
  HotelGuestsQueryDto,
  UpdateHotelGuestDto,
  UpdateHotelGuestDetailsDto,
} from './dto/hotel-guest.dto.js';

const GUEST_NOT_FOUND = 'Hotel guest not found';

type GuestAccess = { role: AdminRole };

@Injectable()
export class HotelGuestsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(adminId: number, query: HotelGuestsQueryDto) {
    await this.getActiveAdmin(adminId);
    const search = query.search?.trim();
    const rows = await this.prisma.customer.findMany({
      where: search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { phone: { contains: search, mode: 'insensitive' } },
              { email: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {},
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
      skip: query.skip,
      take: query.take,
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        createdAt: true,
        _count: { select: { hotelReservations: true } },
      },
    });
    return rows.map(({ _count, ...guest }) => ({
      ...guest,
      hotelReservationCount: _count.hotelReservations,
    }));
  }

  async get(adminId: number, id: string) {
    const admin = await this.getActiveAdmin(adminId);
    const guest = await this.prisma.customer.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        createdAt: true,
        updatedAt: true,
        guestDetails: {
          select: {
            nationality: true,
            dateOfBirth: true,
            passportNumber: true,
            address: true,
          },
        },
        hotelReservations: {
          orderBy: [{ checkInDate: 'desc' }, { createdAt: 'desc' }],
          select: {
            id: true,
            bookingReference: true,
            checkInDate: true,
            checkOutDate: true,
            adults: true,
            children: true,
            status: true,
            totalAmount: true,
          },
        },
      },
    });
    if (!guest) throw new NotFoundException(GUEST_NOT_FOUND);

    return {
      id: guest.id,
      name: guest.name,
      phone: guest.phone,
      email: guest.email,
      createdAt: guest.createdAt,
      updatedAt: guest.updatedAt,
      guestDetails: guest.guestDetails
        ? {
            ...guest.guestDetails,
            dateOfBirth: guest.guestDetails.dateOfBirth
              ? this.dateString(guest.guestDetails.dateOfBirth)
              : null,
            passportNumber:
              admin.role === AdminRole.owner || admin.role === AdminRole.admin
                ? guest.guestDetails.passportNumber
                : this.maskPassport(guest.guestDetails.passportNumber),
          }
        : null,
      hotelReservations: guest.hotelReservations.map((reservation) => ({
        ...reservation,
        checkInDate: this.dateString(reservation.checkInDate),
        checkOutDate: this.dateString(reservation.checkOutDate),
        totalAmount: reservation.totalAmount?.toFixed(2) ?? null,
      })),
    };
  }

  async update(adminId: number, id: string, dto: UpdateHotelGuestDto) {
    await this.getActiveAdmin(adminId);
    try {
      return await this.prisma.$transaction(async (tx) => {
        const existing = await tx.customer.findUnique({
          where: { id },
          select: { id: true, name: true, phone: true, email: true },
        });
        if (!existing) throw new NotFoundException(GUEST_NOT_FOUND);

        const data: Prisma.CustomerUpdateInput = {};
        if (dto.name !== undefined) data.name = dto.name.trim();
        if (dto.phone !== undefined) data.phone = dto.phone.trim();
        if (dto.email !== undefined) data.email = dto.email;
        if (!Object.keys(data).length) return existing;

        const updated = await tx.customer.update({
          where: { id },
          data,
          select: { id: true, name: true, phone: true, email: true },
        });
        await this.audit(tx, adminId, 'hotel_guest.update', 'Customer', id, {
          before: existing,
          after: updated,
        });
        return updated;
      });
    } catch (error) {
      if (this.isPrismaError(error, 'P2002')) {
        throw new ConflictException('A customer with that phone number already exists');
      }
      throw error;
    }
  }

  async updateDetails(
    adminId: number,
    customerId: string,
    dto: UpdateHotelGuestDetailsDto,
  ) {
    const admin = await this.getActiveAdmin(adminId);
    return this.prisma.$transaction(async (tx) => {
      const customer = await tx.customer.findUnique({
        where: { id: customerId },
        select: { id: true },
      });
      if (!customer) throw new NotFoundException(GUEST_NOT_FOUND);

      const existing = await tx.guestDetails.findUnique({
        where: { customerId },
      });
      const data: Prisma.GuestDetailsUncheckedUpdateInput = {};
      if (dto.nationality !== undefined) data.nationality = dto.nationality;
      if (dto.dateOfBirth !== undefined) {
        data.dateOfBirth = dto.dateOfBirth === null
          ? null
          : this.parseDate(dto.dateOfBirth, 'dateOfBirth');
      }
      if (dto.passportNumber !== undefined) data.passportNumber = dto.passportNumber;
      if (dto.address !== undefined) data.address = dto.address;

      if (existing && !Object.keys(data).length) {
        return this.presentGuestDetails(existing, admin.role);
      }
      const details = await tx.guestDetails.upsert({
        where: { customerId },
        create: {
          customerId,
          nationality: dto.nationality ?? null,
          dateOfBirth:
            dto.dateOfBirth === undefined || dto.dateOfBirth === null
              ? null
              : this.parseDate(dto.dateOfBirth, 'dateOfBirth'),
          passportNumber: dto.passportNumber ?? null,
          address: dto.address ?? null,
        },
        update: data,
      });
      await this.audit(
        tx,
        adminId,
        existing ? 'hotel_guest.details.update' : 'hotel_guest.details.create',
        'GuestDetails',
        details.id,
        {
          customerId,
          before: existing ? this.auditDetails(existing) : null,
          after: this.auditDetails(details),
        },
      );
      return this.presentGuestDetails(details, admin.role);
    });
  }

  private async getActiveAdmin(adminId: number): Promise<GuestAccess> {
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
    return { role: admin.role };
  }

  private presentGuestDetails(
    details: {
      id: string;
      customerId: string;
      nationality: string | null;
      dateOfBirth: Date | null;
      passportNumber: string | null;
      address: string | null;
    },
    role: AdminRole,
  ) {
    return {
      nationality: details.nationality,
      dateOfBirth: details.dateOfBirth ? this.dateString(details.dateOfBirth) : null,
      passportNumber:
        role === AdminRole.owner || role === AdminRole.admin
          ? details.passportNumber
          : this.maskPassport(details.passportNumber),
      address: details.address,
    };
  }

  private auditDetails(details: {
    nationality: string | null;
    dateOfBirth: Date | null;
    passportNumber: string | null;
    address: string | null;
  }) {
    return {
      nationality: details.nationality,
      dateOfBirth: details.dateOfBirth ? this.dateString(details.dateOfBirth) : null,
      passportNumber: details.passportNumber,
      address: details.address,
    };
  }

  private maskPassport(passportNumber: string | null): string | null {
    if (!passportNumber) return passportNumber;
    if (passportNumber.length <= 3) return '***';
    return `***${passportNumber.slice(-3)}`;
  }

  private parseDate(value: string, field: string): Date {
    const date = new Date(`${value}T00:00:00.000Z`);
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
      Number.isNaN(date.getTime()) ||
      date.toISOString().slice(0, 10) !== value
    ) {
      throw new BadRequestException(`${field} must be a valid calendar date (YYYY-MM-DD)`);
    }
    return date;
  }

  private dateString(value: Date): string {
    return value.toISOString().slice(0, 10);
  }

  private audit(
    tx: Prisma.TransactionClient,
    adminId: number,
    action: string,
    entity: string,
    entityId: string,
    diff: unknown,
  ) {
    return tx.auditLog.create({
      data: {
        admin_id: adminId,
        action,
        entity,
        entity_id: entityId,
        diff: JSON.parse(JSON.stringify(diff)) as Prisma.InputJsonValue,
      },
    });
  }

  private isPrismaError(error: unknown, code: string): boolean {
    return error instanceof Prisma.PrismaClientKnownRequestError && error.code === code;
  }
}
