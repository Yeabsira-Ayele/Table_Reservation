import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import { ImageCleanupService } from '../cloudinary/image-cleanup.service.js';
import { ContentAccessService } from '../content-access.service.js';
import { audit, isPrismaError, money } from '../content-utils.js';
import type {
  CreateFoodCategoryDto,
  CreateFoodItemDto,
  UpdateFoodCategoryDto,
  UpdateFoodItemDto,
} from '../dto/food.dto.js';

const DUPLICATE_CATEGORY = 'A category with that name already exists';
const CATEGORY_NOT_FOUND = 'Food category not found';
const ITEM_NOT_FOUND = 'Food item not found';

const itemInclude = {
  category: { select: { category_id: true, name: true } },
} satisfies Prisma.FoodItemInclude;

type ItemRow = Prisma.FoodItemGetPayload<{ include: typeof itemInclude }>;
export const presentItem = (row: ItemRow) => ({ ...row, price: money(row.price) });

@Injectable()
export class FoodService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly access: ContentAccessService,
    private readonly images: ImageCleanupService,
  ) {}

  // ───────────────────────── Categories ─────────────────────────

  listCategories() {
    return this.prisma.foodCategory.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { items: true } } },
    });
  }

  private async assertCategoryNameFree(name: string, exceptId?: number) {
    const clash = await this.prisma.foodCategory.findFirst({
      where: {
        name: { equals: name, mode: 'insensitive' },
        ...(exceptId ? { NOT: { category_id: exceptId } } : {}),
      },
      select: { category_id: true },
    });
    if (clash) throw new ConflictException(DUPLICATE_CATEGORY);
  }

  async createCategory(adminId: number, dto: CreateFoodCategoryDto) {
    await this.access.assertCanManage(adminId);
    const name = dto.name.trim();
    await this.assertCategoryNameFree(name);
    try {
      return await this.prisma.$transaction(async (tx) => {
        const category = await tx.foodCategory.create({ data: { name } });
        await audit(tx, adminId, 'food_category.create', 'FoodCategory', category.category_id, { name });
        return category;
      });
    } catch (e) {
      if (isPrismaError(e, 'P2002')) throw new ConflictException(DUPLICATE_CATEGORY);
      throw e;
    }
  }

  async updateCategory(adminId: number, id: number, dto: UpdateFoodCategoryDto) {
    await this.access.assertCanManage(adminId);
    const existing = await this.prisma.foodCategory.findUnique({ where: { category_id: id } });
    if (!existing) throw new NotFoundException(CATEGORY_NOT_FOUND);
    if (dto.name === undefined) return existing;
    const name = dto.name.trim();
    await this.assertCategoryNameFree(name, id);
    try {
      return await this.prisma.$transaction(async (tx) => {
        const category = await tx.foodCategory.update({ where: { category_id: id }, data: { name } });
        await audit(tx, adminId, 'food_category.update', 'FoodCategory', id, {
          before: { name: existing.name },
          after: { name },
        });
        return category;
      });
    } catch (e) {
      if (isPrismaError(e, 'P2002')) throw new ConflictException(DUPLICATE_CATEGORY);
      throw e;
    }
  }

  async deleteCategory(adminId: number, id: number) {
    await this.access.assertCanManage(adminId);
    const existing = await this.prisma.foodCategory.findUnique({
      where: { category_id: id },
      include: { _count: { select: { items: true } } },
    });
    if (!existing) throw new NotFoundException(CATEGORY_NOT_FOUND);
    const count = existing._count.items;
    if (count > 0) {
      throw new ConflictException(
        `This category still has ${count} food item${count === 1 ? '' : 's'}. Move or delete them first.`,
      );
    }
    try {
      return await this.prisma.$transaction(async (tx) => {
        const category = await tx.foodCategory.delete({ where: { category_id: id } });
        await audit(tx, adminId, 'food_category.delete', 'FoodCategory', id, { before: { name: existing.name } });
        return category;
      });
    } catch (e) {
      // An item was added between the check and the delete (FK is ON DELETE RESTRICT).
      if (isPrismaError(e, 'P2003')) {
        throw new ConflictException('This category still has food items. Move or delete them first.');
      }
      throw e;
    }
  }

  // ───────────────────────── Items ─────────────────────────

  async listItems() {
    const rows = await this.prisma.foodItem.findMany({
      include: itemInclude,
      orderBy: [{ category_id: 'asc' }, { sort_order: 'asc' }, { name: 'asc' }],
    });
    return rows.map(presentItem);
  }

  private async assertCategoryExists(categoryId: number) {
    const found = await this.prisma.foodCategory.findUnique({
      where: { category_id: categoryId },
      select: { category_id: true },
    });
    if (!found) throw new NotFoundException(CATEGORY_NOT_FOUND);
  }

  async createItem(adminId: number, dto: CreateFoodItemDto) {
    await this.access.assertCanManage(adminId);
    await this.assertCategoryExists(dto.category_id);
    const data: Prisma.FoodItemUncheckedCreateInput = {
      category_id: dto.category_id,
      name: dto.name.trim(),
      description: dto.description ?? null,
      photo_url: dto.photo_url ?? null,
      price: new Prisma.Decimal(dto.price),
      is_available: dto.is_available ?? true,
      sort_order: dto.sort_order ?? 0,
    };
    const row = await this.prisma.$transaction(async (tx) => {
      const created = await tx.foodItem.create({ data, include: itemInclude });
      await audit(tx, adminId, 'food_item.create', 'FoodItem', created.food_id, {
        ...data,
        price: money(dto.price),
      });
      return created;
    });
    return presentItem(row);
  }

  async updateItem(adminId: number, id: number, dto: UpdateFoodItemDto) {
    await this.access.assertCanManage(adminId);
    const existing = await this.prisma.foodItem.findUnique({ where: { food_id: id } });
    if (!existing) throw new NotFoundException(ITEM_NOT_FOUND);
    if (dto.category_id !== undefined) await this.assertCategoryExists(dto.category_id);

    const data: Prisma.FoodItemUncheckedUpdateInput = {};
    if (dto.category_id !== undefined) data.category_id = dto.category_id;
    if (dto.name !== undefined) data.name = dto.name.trim();
    if (dto.description !== undefined) data.description = dto.description;
    if (dto.photo_url !== undefined) data.photo_url = dto.photo_url;
    if (dto.price !== undefined) data.price = new Prisma.Decimal(dto.price);
    if (dto.is_available !== undefined) data.is_available = dto.is_available;
    if (dto.sort_order !== undefined) data.sort_order = dto.sort_order;
    if (!Object.keys(data).length) return presentItem({ ...existing, category: await this.categoryOf(existing.category_id) });

    const row = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.foodItem.update({ where: { food_id: id }, data, include: itemInclude });
      await audit(tx, adminId, 'food_item.update', 'FoodItem', id, {
        changed: Object.keys(data),
        before: { name: existing.name, price: money(existing.price) },
      });
      return updated;
    });
    // Only after the database change has succeeded: drop the replaced photo.
    if (dto.photo_url !== undefined && existing.photo_url !== row.photo_url) {
      await this.images.releaseIfUnused(existing.photo_url);
    }
    return presentItem(row);
  }

  private categoryOf(categoryId: number) {
    return this.prisma.foodCategory
      .findUnique({ where: { category_id: categoryId }, select: { category_id: true, name: true } })
      .then((c) => c ?? { category_id: categoryId, name: '' });
  }

  async setItemAvailability(adminId: number, id: number, isAvailable: boolean) {
    await this.access.assertCanManage(adminId);
    const existing = await this.prisma.foodItem.findUnique({ where: { food_id: id } });
    if (!existing) throw new NotFoundException(ITEM_NOT_FOUND);
    const row = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.foodItem.update({
        where: { food_id: id },
        data: { is_available: isAvailable },
        include: itemInclude,
      });
      await audit(tx, adminId, 'food_item.availability', 'FoodItem', id, {
        before: existing.is_available,
        after: isAvailable,
      });
      return updated;
    });
    return presentItem(row);
  }

  async deleteItem(adminId: number, id: number) {
    await this.access.assertCanManage(adminId);
    const existing = await this.prisma.foodItem.findUnique({ where: { food_id: id } });
    if (!existing) throw new NotFoundException(ITEM_NOT_FOUND);
    await this.prisma.$transaction(async (tx) => {
      await tx.foodItem.delete({ where: { food_id: id } });
      await audit(tx, adminId, 'food_item.delete', 'FoodItem', id, {
        before: { name: existing.name, category_id: existing.category_id },
      });
    });
    await this.images.releaseIfUnused(existing.photo_url);
    return { food_id: id, deleted: true };
  }
}
