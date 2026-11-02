import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { ItemCategory } from '@prisma/client';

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
        ...(item.category !== ItemCategory.SEATING && item.category !== ItemCategory.SEAT
          ? { status: undefined }
          : {}),
      })),
    };
  }
}
