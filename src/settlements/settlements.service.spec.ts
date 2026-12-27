import { BadRequestException, ConflictException } from '@nestjs/common';
import { AdminRole, Prisma } from '@prisma/client';
import { describe, expect, it, vi } from 'vitest';
import { SettlementsService } from './settlements.service.js';

describe('SettlementsService', () => {
  it('requires acknowledging unpaid/partial orders before creating a settlement', async () => {
    const prisma = {
      $transaction: vi.fn((cb: (tx: unknown) => unknown) =>
        cb({
          admin: {
            findUnique: vi.fn().mockResolvedValue({
              admin_id: 10,
              role: AdminRole.waiter,
              name: 'Ada',
            }),
          },
          orderPayment: {
            findMany: vi
              .fn()
              .mockResolvedValue([
                { id: 'p1', amount: new Prisma.Decimal(120) },
              ]),
          },
          order: {
            findMany: vi.fn().mockResolvedValue([{ id: 'unpaid-1' }]),
          },
        }),
      ),
    };
    const service = new SettlementsService(prisma as never, { publish: vi.fn() } as never);
    await expect(
      service.createSettlement(
        {
          waiterId: 10,
          submittedAmount: '120',
          acknowledgeUnpaidOrders: false,
        },
        2,
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects settling payments twice when updateMany count does not match', async () => {
    const prisma = {
      $transaction: vi.fn((cb: (tx: unknown) => unknown) =>
        cb({
          admin: {
            findUnique: vi.fn().mockResolvedValue({
              admin_id: 10,
              role: AdminRole.waiter,
              name: 'Ada',
            }),
          },
          orderPayment: {
            findMany: vi
              .fn()
              .mockResolvedValue([
                { id: 'p1', amount: new Prisma.Decimal(100) },
                { id: 'p2', amount: new Prisma.Decimal(50) },
              ]),
            updateMany: vi.fn().mockResolvedValue({ count: 1 }),
          },
          order: { findMany: vi.fn().mockResolvedValue([]) },
          waiterSettlement: {
            create: vi.fn().mockResolvedValue({ id: 's1' }),
          },
        }),
      ),
    };
    const service = new SettlementsService(prisma as never, { publish: vi.fn() } as never);
    await expect(
      service.createSettlement(
        {
          waiterId: 10,
          submittedAmount: '150',
          acknowledgeUnpaidOrders: true,
        },
        2,
      ),
    ).rejects.toBeInstanceOf(ConflictException);
  });
});
