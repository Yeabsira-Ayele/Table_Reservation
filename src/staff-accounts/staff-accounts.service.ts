import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import { AdminRole, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { LiveEventsService } from '../live-events/live-events.service.js';
import {
  CreateStaffAccountDto,
  MANAGED_STAFF_ROLES,
  ResetStaffPasswordDto,
} from './dto/staff-accounts.dto.js';

export interface StaffAccountView {
  id: number;
  name: string;
  email: string;
  role: 'waiter' | 'cashier';
  isActive: boolean;
  createdAt: string;
}

function toView(row: {
  admin_id: number;
  name: string;
  email: string;
  role: AdminRole;
  is_active: boolean;
  created_at: Date;
}): StaffAccountView {
  return {
    id: row.admin_id,
    name: row.name,
    email: row.email,
    role: row.role === AdminRole.cashier ? 'cashier' : 'waiter',
    isActive: row.is_active,
    createdAt: row.created_at.toISOString(),
  };
}

@Injectable()
export class StaffAccountsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwordHasher: PasswordHasher,
    private readonly liveEvents: LiveEventsService,
  ) {}

  async list(): Promise<StaffAccountView[]> {
    const rows = await this.prisma.admin.findMany({
      where: { role: { in: [...MANAGED_STAFF_ROLES] } },
      orderBy: [{ is_active: 'desc' }, { created_at: 'desc' }],
      select: {
        admin_id: true,
        name: true,
        email: true,
        role: true,
        is_active: true,
        created_at: true,
      },
    });
    return rows.map(toView);
  }

  async create(
    dto: CreateStaffAccountDto,
    actorId: number,
  ): Promise<StaffAccountView> {
    const email = dto.email.trim().toLowerCase();
    const name = dto.name.trim();
    const hashedPassword = await this.passwordHasher.hash(dto.password);

    try {
      const created = await this.prisma.$transaction(async (tx) => {
        const account = await tx.admin.create({
          data: {
            name,
            email,
            hashed_password: hashedPassword,
            role: dto.role,
            is_active: true,
          },
          select: {
            admin_id: true,
            name: true,
            email: true,
            role: true,
            is_active: true,
            created_at: true,
          },
        });
        await tx.auditLog.create({
          data: {
            admin_id: actorId,
            action: 'create_staff_account',
            entity: 'Admin',
            entity_id: String(account.admin_id),
            diff: { name: account.name, email: account.email, role: account.role },
          },
        });
        return account;
      });
      return toView(created);
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === 'P2002'
      ) {
        throw new ConflictException('An account with this email already exists.');
      }
      throw err;
    }
  }

  async deactivate(id: number, actorId: number): Promise<StaffAccountView> {
    const existing = await this.prisma.admin.findUnique({
      where: { admin_id: id },
      select: { admin_id: true, role: true, is_active: true, email: true },
    });
    if (
      !existing ||
      !(MANAGED_STAFF_ROLES as readonly AdminRole[]).includes(existing.role)
    ) {
      throw new NotFoundException('Waiter or cashier account not found.');
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const account = await tx.admin.update({
        where: { admin_id: id },
        data: { is_active: false },
        select: {
          admin_id: true,
          name: true,
          email: true,
          role: true,
          is_active: true,
          created_at: true,
        },
      });
      await tx.session.deleteMany({ where: { admin_id: id } });
      await tx.auditLog.create({
        data: {
          admin_id: actorId,
          action: 'deactivate_staff_account',
          entity: 'Admin',
          entity_id: String(id),
          diff: { previousActive: existing.is_active, nextActive: false },
        },
      });
      return account;
    });

    this.liveEvents.closeUser(id);
    return toView(updated);
  }

  async resetPassword(
    id: number,
    dto: ResetStaffPasswordDto,
    actorId: number,
  ): Promise<StaffAccountView> {
    const existing = await this.prisma.admin.findUnique({
      where: { admin_id: id },
      select: { admin_id: true, role: true },
    });
    if (
      !existing ||
      !(MANAGED_STAFF_ROLES as readonly AdminRole[]).includes(existing.role)
    ) {
      throw new NotFoundException('Waiter or cashier account not found.');
    }

    const hashedPassword = await this.passwordHasher.hash(dto.newPassword);

    const updated = await this.prisma.$transaction(async (tx) => {
      const account = await tx.admin.update({
        where: { admin_id: id },
        data: { hashed_password: hashedPassword },
        select: {
          admin_id: true,
          name: true,
          email: true,
          role: true,
          is_active: true,
          created_at: true,
        },
      });
      await tx.session.deleteMany({ where: { admin_id: id } });
      await tx.auditLog.create({
        data: {
          admin_id: actorId,
          action: 'reset_staff_password',
          entity: 'Admin',
          entity_id: String(id),
          diff: { sessionsRevoked: true },
        },
      });
      return account;
    });

    return toView(updated);
  }
}
