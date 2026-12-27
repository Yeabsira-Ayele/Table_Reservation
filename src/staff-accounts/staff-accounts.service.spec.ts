import { NotFoundException } from '@nestjs/common';
import { AdminRole } from '@prisma/client';
import { describe, expect, it, vi } from 'vitest';
import { StaffAccountsService } from './staff-accounts.service.js';

describe('StaffAccountsService', () => {
  it('revokes all sessions immediately when deactivating a waiter/cashier account', async () => {
    const sessionDeleteMany = vi.fn().mockResolvedValue({ count: 2 });
    const adminUpdate = vi.fn().mockResolvedValue({
      admin_id: 5,
      name: 'Sam',
      email: 'sam@example.com',
      role: AdminRole.waiter,
      is_active: false,
      created_at: new Date('2026-12-01T00:00:00.000Z'),
    });
    const auditCreate = vi.fn().mockResolvedValue({});

    const prisma = {
      admin: {
        findUnique: vi.fn().mockResolvedValue({
          admin_id: 5,
          role: AdminRole.waiter,
          is_active: true,
          email: 'sam@example.com',
        }),
      },
      $transaction: vi.fn((cb: (tx: unknown) => unknown) =>
        cb({
          admin: { update: adminUpdate },
          session: { deleteMany: sessionDeleteMany },
          auditLog: { create: auditCreate },
        }),
      ),
    };
    const hasher = { hash: vi.fn().mockResolvedValue('hashed') };
    const service = new StaffAccountsService(prisma as never, hasher as never, { closeUser: vi.fn() } as never);

    const res = await service.deactivate(5, 1);
    expect(res.isActive).toBe(false);
    expect(sessionDeleteMany).toHaveBeenCalledWith({ where: { admin_id: 5 } });
    expect(auditCreate).toHaveBeenCalledTimes(1);
  });

  it('refuses to deactivate owner/admin/staff accounts', async () => {
    const prisma = {
      admin: {
        findUnique: vi.fn().mockResolvedValue({
          admin_id: 1,
          role: AdminRole.owner,
          is_active: true,
          email: 'owner@example.com',
        }),
      },
    };
    const service = new StaffAccountsService(prisma as never, {} as never, { closeUser: vi.fn() } as never);
    await expect(service.deactivate(1, 2)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
