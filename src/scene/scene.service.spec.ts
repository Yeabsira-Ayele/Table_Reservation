import { ItemCategory, ItemStatus } from '@prisma/client';
import { describe, expect, it, vi } from 'vitest';
import { SceneService } from './scene.service.js';

describe('SceneService', () => {
  it('retains waitress status for rendering while stripping decor status', async () => {
    const waiter = {
      id: 'waiter-id',
      typeKey: 'waiter',
      category: ItemCategory.DECOR,
      status: ItemStatus.UNAVAILABLE,
      retiredAt: null,
    };
    const plant = {
      id: 'plant-id',
      typeKey: 'plants',
      category: ItemCategory.DECOR,
      status: ItemStatus.AVAILABLE,
      retiredAt: null,
    };
    const prisma = {
      room: { findUnique: vi.fn(async () => null) },
      item: { findMany: vi.fn(async () => [waiter, plant]) },
    };
    const service = new SceneService(prisma as never);

    const scene = await service.get();

    expect(scene.items[0]).toMatchObject({ typeKey: 'waiter', status: ItemStatus.UNAVAILABLE });
    expect(scene.items[1]).toHaveProperty('status', undefined);
  });
});
