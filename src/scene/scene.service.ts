import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { BOOKABLE_CATEGORIES } from '../catalog/bookable-categories.js';

@Injectable()
export class SceneService {
  constructor(private readonly prisma: PrismaService) {}

  async get() {
    const [room, items] = await Promise.all([
      this.prisma.room.findUnique({ where: { id: 'main' } }),
      this.prisma.item.findMany({
        where: { retiredAt: null },
        orderBy: [{ parentId: 'asc' }, { createdAt: 'asc' }],
      }),
    ]);
    return {
      room,
      items: items.map((item) => ({
        ...item,
        ...(!BOOKABLE_CATEGORIES.includes(
          item.category as (typeof BOOKABLE_CATEGORIES)[number],
        ) && item.typeKey !== 'waiter'
          ? { status: undefined }
          : {}),
      })),
    };
  }
}
