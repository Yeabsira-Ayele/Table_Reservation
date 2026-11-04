import { ForbiddenException } from '@nestjs/common';
import { AdminRole } from '@prisma/client';
import { SettingsService } from './settings.service.js';

function build() {
  const saved = new Map<string, unknown>();
  const tx = {
    setting: {
      upsert: vi.fn(async ({ where, create, update }: any) => {
        if (!saved.has(where.key)) saved.set(where.key, create.value);
        else if (update.value !== undefined) saved.set(where.key, update.value);
        return { key: where.key, value: saved.get(where.key) };
      }),
      findMany: vi.fn(async () =>
        [...saved].map(([key, value]) => ({ key, value })),
      ),
    },
    auditLog: { create: vi.fn(async () => undefined) },
  };
  const prisma: any = {
    admin: {
      findUnique: vi.fn(async () => ({ role: AdminRole.admin, is_active: true })),
    },
    $transaction: async (callback: (client: any) => unknown) => callback(tx),
  };
  return { service: new SettingsService(prisma), tx, saved, prisma };
}

describe('SettingsService', () => {
  it('seeds defaults when settings are read', async () => {
    const { service } = build();
    await expect(service.get()).resolves.toEqual({
      maxItemsPerGroup: 10,
      maxGuestsPerGroup: 30,
      bookingProtectionEnabled: false,
    });
  });

  it('updates typed values and writes an audit log', async () => {
    const { service, tx } = build();
    await expect(
      service.update(1, {
        maxItemsPerGroup: 6,
        maxGuestsPerGroup: 20,
        bookingProtectionEnabled: true,
      }),
    ).resolves.toEqual({
      maxItemsPerGroup: 6,
      maxGuestsPerGroup: 20,
      bookingProtectionEnabled: true,
    });
    expect(tx.auditLog.create).toHaveBeenCalledOnce();
  });

  it('rejects non-admin users', async () => {
    const { service, prisma } = build();
    prisma.admin.findUnique.mockResolvedValue({
      role: AdminRole.staff,
      is_active: true,
    });
    await expect(
      service.update(1, {
        maxItemsPerGroup: 10,
        maxGuestsPerGroup: 30,
        bookingProtectionEnabled: false,
      }),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });
});
