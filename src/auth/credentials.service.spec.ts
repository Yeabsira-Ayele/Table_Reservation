import { AdminRole } from '@prisma/client';
import { describe, expect, it, vi } from 'vitest';
import { CredentialsService } from './credentials.service.js';

describe('CredentialsService', () => {
  const makeService = (admin: Record<string, unknown> | null, valid = true) => {
    const prisma = {
      admin: { findUnique: vi.fn().mockResolvedValue(admin) },
    };
    const passwordHasher = {
      verify: vi.fn().mockResolvedValue(valid),
    };
    return {
      service: new CredentialsService(prisma as never, passwordHasher as never),
      prisma,
      passwordHasher,
    };
  };

  it('returns id, name, email and role for an active waiter', async () => {
    const { service, prisma } = makeService({
      admin_id: 7,
      name: 'Ada',
      email: 'ada@example.com',
      hashed_password: 'hash',
      is_active: true,
      role: AdminRole.waiter,
    });
    const res = await service.verify(' ADA@Example.com ', 'secret123');
    expect(prisma.admin.findUnique).toHaveBeenCalledWith({
      where: { email: 'ada@example.com' },
    });
    expect(res).toEqual({
      id: '7',
      name: 'Ada',
      email: 'ada@example.com',
      role: AdminRole.waiter,
    });
  });

  it('returns null for a deactivated account even when password matches', async () => {
    const { service } = makeService({
      admin_id: 8,
      name: 'Bob',
      email: 'bob@example.com',
      hashed_password: 'hash',
      is_active: false,
      role: AdminRole.cashier,
    });
    expect(await service.verify('bob@example.com', 'secret123')).toBeNull();
  });

  it('still runs password verification when email does not exist', async () => {
    const { service, passwordHasher } = makeService(null, false);
    expect(await service.verify('missing@example.com', 'nope')).toBeNull();
    expect(passwordHasher.verify).toHaveBeenCalledWith('nope', undefined);
  });
});
