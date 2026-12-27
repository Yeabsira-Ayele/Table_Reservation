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
        select: {
          id: true,
          typeKey: true,
          category: true,
          name: true,
          parentId: true,
          posX: true,
          posZ: true,
          elevation: true,
          rotation: true,
          width: true,
          depth: true,
          height: true,
          variant: true,
          color: true,
          props: true,
          chairCount: true,
          shape: true,
          status: true,
        },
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
