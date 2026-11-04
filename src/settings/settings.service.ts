import {
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { AdminRole, Prisma, type Setting } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { UpdateSettingsDto } from './dto/update-settings.dto.js';

export type AppSettings = {
  maxItemsPerGroup: number;
  maxGuestsPerGroup: number;
  bookingProtectionEnabled: boolean;
};

const DEFAULT_SETTINGS: AppSettings = {
  maxItemsPerGroup: 10,
  maxGuestsPerGroup: 30,
  bookingProtectionEnabled: false,
};

const SETTING_KEYS = Object.keys(DEFAULT_SETTINGS) as (keyof AppSettings)[];

@Injectable()
export class SettingsService {
  constructor(private readonly prisma: PrismaService) {}

  private async assertCanManage(adminId: number) {
    if (!Number.isInteger(adminId)) {
      throw new ForbiddenException('Invalid admin id');
    }
    const admin = await this.prisma.admin.findUnique({
      where: { admin_id: adminId },
      select: { role: true, is_active: true },
    });
    if (
      !admin?.is_active ||
      (admin.role !== AdminRole.owner && admin.role !== AdminRole.admin)
    ) {
      throw new ForbiddenException('Only active owners and admins can manage settings');
    }
  }

  private parse(rows: Setting[]): AppSettings {
    const values = new Map(rows.map(({ key, value }) => [key, value]));
    return {
      maxItemsPerGroup: this.readInteger(values.get('maxItemsPerGroup'), 'maxItemsPerGroup'),
      maxGuestsPerGroup: this.readInteger(values.get('maxGuestsPerGroup'), 'maxGuestsPerGroup'),
      bookingProtectionEnabled: this.readBoolean(
        values.get('bookingProtectionEnabled'),
        'bookingProtectionEnabled',
      ),
    };
  }

  private readInteger(value: Prisma.JsonValue | undefined, key: string): number {
    if (typeof value !== 'number' || !Number.isInteger(value) || value < 1) {
      throw new Error(`Setting ${key} is invalid`);
    }
    return value;
  }

  private readBoolean(value: Prisma.JsonValue | undefined, key: string): boolean {
    if (typeof value !== 'boolean') throw new Error(`Setting ${key} is invalid`);
    return value;
  }

  async get(adminId?: number): Promise<AppSettings> {
    if (adminId !== undefined) await this.assertCanManage(adminId);
    const rows = await this.prisma.$transaction(async (tx) => {
      for (const key of SETTING_KEYS) {
        await tx.setting.upsert({
          where: { key },
          create: { key, value: DEFAULT_SETTINGS[key] },
          update: {},
        });
      }
      return tx.setting.findMany({ where: { key: { in: SETTING_KEYS } } });
    });
    return this.parse(rows);
  }

  async update(adminId: number, dto: UpdateSettingsDto): Promise<AppSettings> {
    await this.assertCanManage(adminId);
    return this.prisma.$transaction(async (tx) => {
      const beforeRows = await tx.setting.findMany({
        where: { key: { in: SETTING_KEYS } },
      });
      const before = {
        ...DEFAULT_SETTINGS,
        ...Object.fromEntries(beforeRows.map(({ key, value }) => [key, value])),
      } as AppSettings;
      const updated: AppSettings = {
        maxItemsPerGroup: dto.maxItemsPerGroup,
        maxGuestsPerGroup: dto.maxGuestsPerGroup,
        bookingProtectionEnabled: dto.bookingProtectionEnabled,
      };
      for (const key of SETTING_KEYS) {
        await tx.setting.upsert({
          where: { key },
          create: { key, value: updated[key] },
          update: { value: updated[key] },
        });
      }
      await tx.auditLog.create({
        data: {
          admin_id: adminId,
          action: 'settings.update',
          entity: 'settings',
          diff: JSON.parse(JSON.stringify({ before, after: updated })) as Prisma.InputJsonValue,
        },
      });
      return updated;
    });
  }
}
