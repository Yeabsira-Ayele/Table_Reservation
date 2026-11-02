import { createHash, randomUUID } from 'node:crypto';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import {
  AdminRole,
  ItemCategory,
  ItemStatus,
  Prisma,
  type Item,
  type Room,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import { LAYOUT_ROLES } from '../admin/admin.service.js';
import {
  generateCatalogChildren,
  getCatalogItem,
  type CatalogItemInstance,
} from '../catalog/item-catalog.js';
import { assertValidCatalogItems } from '../catalog/item-validation.js';
import { PublishLayoutDto, SaveDraftDto } from './dto/layout.dto.js';

const ROOM_ID = 'main';
const PUBLISH_LOCK_KEY = 'layout_lock';

type LayoutRoom = Omit<Room, 'updatedAt'>;
type LayoutDocument = { room: LayoutRoom; items: CatalogItemInstance[] };
type ItemRecord = Record<string, unknown>;

const toJson = (value: unknown) =>
  JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;

const isRecord = (value: unknown): value is ItemRecord =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function normalizeRoom(raw: unknown): LayoutRoom {
  if (!isRecord(raw)) throw new BadRequestException('room must be an object');
  const numericFields = ['floorWidth', 'floorDepth', 'wallHeight', 'wallThickness'] as const;
  for (const field of numericFields) {
    if (typeof raw[field] !== 'number' || !Number.isFinite(raw[field]) || raw[field] <= 0) {
      throw new BadRequestException(`room.${field} must be a positive number`);
    }
  }
  if (typeof raw.floorFinish !== 'string' || !raw.floorFinish.trim()) {
    throw new BadRequestException('room.floorFinish must be a non-empty string');
  }
  if (raw.wallFinish !== undefined && raw.wallFinish !== null && typeof raw.wallFinish !== 'string') {
    throw new BadRequestException('room.wallFinish must be a string or null');
  }
  if (raw.wallsHidden !== undefined && typeof raw.wallsHidden !== 'boolean') {
    throw new BadRequestException('room.wallsHidden must be a boolean');
  }
  return {
    id: ROOM_ID,
    floorWidth: raw.floorWidth as number,
    floorDepth: raw.floorDepth as number,
    floorFinish: raw.floorFinish.trim(),
    wallHeight: raw.wallHeight as number,
    wallThickness: raw.wallThickness as number,
    wallFinish: (raw.wallFinish as string | null | undefined) ?? null,
    wallsHidden: (raw.wallsHidden as boolean | undefined) ?? false,
  };
}

function normalizeItem(raw: ItemRecord): CatalogItemInstance {
  if (typeof raw.typeKey !== 'string') {
    throw new BadRequestException('Every item needs a catalog typeKey');
  }
  const definition = getCatalogItem(raw.typeKey);
  if (!definition) throw new BadRequestException(`Unknown item typeKey "${raw.typeKey}"`);
  const category = raw.category ?? definition.category;
  if (!Object.values(ItemCategory).includes(category as ItemCategory)) {
    throw new BadRequestException(`Unknown category for ${raw.typeKey}`);
  }
  if (raw.status !== undefined && !Object.values(ItemStatus).includes(raw.status as ItemStatus)) {
    throw new BadRequestException('status must be AVAILABLE or UNAVAILABLE');
  }
  if (raw.rotation !== undefined && !Number.isInteger(raw.rotation)) {
    throw new BadRequestException('item.rotation must be an integer');
  }

  const size = definition.defaultSize;
  const id = typeof raw.id === 'string' && raw.id.length > 0 ? raw.id : randomUUID();
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      id,
    )
  ) {
    throw new BadRequestException('Item ids must be UUIDs');
  }
  return {
    id,
    typeKey: raw.typeKey,
    category: category as ItemCategory,
    name: typeof raw.name === 'string' ? raw.name.trim() : '',
    parentId: typeof raw.parentId === 'string' ? raw.parentId : null,
    posX: typeof raw.posX === 'number' ? raw.posX : 0,
    posZ: typeof raw.posZ === 'number' ? raw.posZ : 0,
    elevation: typeof raw.elevation === 'number' ? raw.elevation : 0,
    rotation: typeof raw.rotation === 'number' ? raw.rotation : 0,
    width: typeof raw.width === 'number' ? raw.width : size.width,
    depth: typeof raw.depth === 'number' ? raw.depth : size.depth,
    height: typeof raw.height === 'number' ? raw.height : size.height,
    variant: typeof raw.variant === 'string' ? raw.variant : null,
    color: typeof raw.color === 'string' ? raw.color : null,
    ...(raw.props !== undefined ? { props: raw.props } : {}),
    chairCount:
      typeof raw.chairCount === 'number'
        ? raw.chairCount
        : definition.defaultChairs ?? null,
    shape:
      typeof raw.shape === 'string'
        ? raw.shape
        : definition.shape ?? null,
    ...(raw.status !== undefined ? { status: raw.status as ItemStatus } : {}),
  };
}

function cleanForDraft(item: CatalogItemInstance): CatalogItemInstance {
  if (item.category === ItemCategory.SEATING || item.category === ItemCategory.SEAT) {
    return item;
  }
  const { status: _status, ...withoutStatus } = item;
  return withoutStatus;
}

function documentVersion(document: LayoutDocument): string {
  const canonical = JSON.stringify({
    room: document.room,
    items: [...document.items].sort((a, b) => a.id.localeCompare(b.id)),
  });
  return createHash('sha256').update(canonical).digest('hex').slice(0, 16);
}

function toCatalogInstance(row: Item): CatalogItemInstance {
  const statusMayBeSet =
    row.category === ItemCategory.SEATING || row.category === ItemCategory.SEAT;
  return {
    id: row.id,
    typeKey: row.typeKey,
    category: row.category,
    name: row.name,
    parentId: row.parentId,
    posX: row.posX,
    posZ: row.posZ,
    elevation: row.elevation,
    rotation: row.rotation,
    width: row.width,
    depth: row.depth,
    height: row.height,
    variant: row.variant,
    color: row.color,
    ...(row.props === null ? {} : { props: row.props }),
    chairCount: row.chairCount,
    shape: row.shape,
    ...(statusMayBeSet ? { status: row.status } : {}),
  };
}

@Injectable()
export class LayoutService {
  constructor(private readonly prisma: PrismaService) {}

  private checkRole(admin: { role: AdminRole; is_active: boolean } | null) {
    if (!admin || !admin.is_active) {
      throw new ForbiddenException('This admin account is not active');
    }
    if (!LAYOUT_ROLES.includes(admin.role)) {
      throw new ForbiddenException('Only owners and admins can change the floor plan');
    }
  }

  private async assertCanEditLayout(adminId: number) {
    const admin = await this.prisma.admin.findUnique({
      where: { admin_id: adminId },
      select: { role: true, is_active: true },
    });
    this.checkRole(admin);
  }

  private async getLiveDocument(client: PrismaService | Prisma.TransactionClient = this.prisma) {
    const [room, rows] = await Promise.all([
      client.room.findUnique({ where: { id: ROOM_ID } }),
      client.item.findMany({
        where: { retiredAt: null },
        orderBy: { id: 'asc' },
      }),
    ]);
    const document = {
      room: room
        ? {
            id: ROOM_ID,
            floorWidth: room.floorWidth,
            floorDepth: room.floorDepth,
            floorFinish: room.floorFinish,
            wallHeight: room.wallHeight,
            wallThickness: room.wallThickness,
            wallFinish: room.wallFinish,
            wallsHidden: room.wallsHidden,
          }
        : null,
      items: rows.map(toCatalogInstance),
    };
    return document;
  }

  async getDraft(adminId: number) {
    await this.assertCanEditLayout(adminId);
    const [draft, live] = await Promise.all([
      this.prisma.layoutDraft.findUnique({ where: { admin_id: adminId } }),
      this.getLiveDocument(),
    ]);
    const version =
      live.room === null
        ? '0'
        : documentVersion({ room: live.room, items: live.items });
    return {
      version,
      draft: draft
        ? {
            base_version: draft.base_version,
            data: draft.data,
            updated_at: draft.updated_at,
          }
        : null,
      published: live,
    };
  }

  async saveDraft(adminId: number, dto: SaveDraftDto) {
    await this.assertCanEditLayout(adminId);
    const data = await this.normalizeDocument(dto);
    const draft = await this.prisma.layoutDraft.upsert({
      where: { admin_id: adminId },
      create: {
        admin_id: adminId,
        base_version: dto.base_version,
        data: toJson(data),
      },
      update: {
        base_version: dto.base_version,
        data: toJson(data),
      },
    });
    return {
      base_version: draft.base_version,
      data,
      updated_at: draft.updated_at,
    };
  }

  async deleteDraft(adminId: number) {
    await this.assertCanEditLayout(adminId);
    const { count } = await this.prisma.layoutDraft.deleteMany({
      where: { admin_id: adminId },
    });
    return { deleted: count > 0 };
  }

  private async normalizeDocument(dto: LayoutDocumentDtoLike): Promise<LayoutDocument> {
    const room = normalizeRoom(dto.room);
    if (!Array.isArray(dto.items) || dto.items.length > 400) {
      throw new BadRequestException('items must be a list of at most 400 items');
    }
    const inputItems = dto.items.map((raw) => {
      if (!isRecord(raw)) throw new BadRequestException('Each item must be an object');
      return normalizeItem(raw);
    });
    const incomingIds = new Set(inputItems.map((item) => item.id));
    const additions: CatalogItemInstance[] = [];
    for (const item of inputItems) {
      const definition = getCatalogItem(item.typeKey);
      if (!definition?.childTemplate?.length) continue;
      const hasTemplateChildren = inputItems.some(
        (candidate) =>
          candidate.parentId === item.id &&
          definition.childTemplate?.some((template) => template.typeKey === candidate.typeKey),
      );
      if (!hasTemplateChildren) additions.push(...generateCatalogChildren(item));
    }
    const items = [...inputItems, ...additions].map(cleanForDraft);
    if (incomingIds.size !== inputItems.length) {
      throw new BadRequestException('Item ids must be unique');
    }
    assertValidCatalogItems(items);
    this.assertNoParentCycles(items);
    return { room, items };
  }

  private assertNoParentCycles(items: readonly CatalogItemInstance[]) {
    const parentById = new Map(items.map((item) => [item.id, item.parentId]));
    for (const item of items) {
      const visited = new Set<string>([item.id]);
      let parentId = item.parentId;
      while (parentId) {
        if (visited.has(parentId)) {
          throw new BadRequestException(`Item ${item.id} has a parent cycle`);
        }
        visited.add(parentId);
        parentId = parentById.get(parentId) ?? null;
      }
    }
  }

  async publish(adminId: number, dto: PublishLayoutDto) {
    const [admin, current] = await Promise.all([
      this.prisma.admin.findUnique({
        where: { admin_id: adminId },
        select: { role: true, is_active: true },
      }),
      this.getLiveDocument(),
    ]);
    this.checkRole(admin);
    if (!current.room) throw new ConflictException('The room has not been initialized');

    const currentVersion = documentVersion({
      room: current.room,
      items: current.items,
    });
    if (dto.base_version !== currentVersion) {
      throw new ConflictException('The layout was changed by someone else. Reload and retry.');
    }
    const next = await this.normalizeDocument(dto);
    if (documentVersion(next) === currentVersion) {
      return { changed: false, version: currentVersion, ...next };
    }

    return this.prisma.$transaction(
      async (tx) => {
        await tx.setting.upsert({
          where: { key: PUBLISH_LOCK_KEY },
          create: { key: PUBLISH_LOCK_KEY, value: new Date().toISOString() },
          update: { value: new Date().toISOString() },
        });
        const fresh = await this.getLiveDocument(tx);
        if (
          !fresh.room ||
          documentVersion({ room: fresh.room, items: fresh.items }) !== dto.base_version
        ) {
          throw new ConflictException(
            'The layout was changed by someone else. Reload and retry.',
          );
        }

        const oldRows = await tx.item.findMany({
          where: { retiredAt: null },
          select: { id: true, parentId: true },
        });
        const oldIds = new Set(oldRows.map((row) => row.id));
        const nextIds = new Set(next.items.map((item) => item.id));
        const removedIds = [...oldIds].filter((id) => !nextIds.has(id));
        const bookingHistory = removedIds.length
          ? await tx.bookingItem.findMany({
              where: { itemId: { in: removedIds } },
              select: { itemId: true },
            })
          : [];
        const retainedIds = new Set(bookingHistory.map((booking) => booking.itemId));
        const parentById = new Map(oldRows.map((row) => [row.id, row.parentId]));
        for (const booking of bookingHistory) {
          let parentId = parentById.get(booking.itemId) ?? null;
          while (parentId) {
            retainedIds.add(parentId);
            parentId = parentById.get(parentId) ?? null;
          }
        }
        const retireIds = removedIds.filter((id) => retainedIds.has(id));
        const deleteIds = removedIds.filter((id) => !retainedIds.has(id));

        await tx.room.upsert({
          where: { id: ROOM_ID },
          create: next.room,
          update: {
            floorWidth: next.room.floorWidth,
            floorDepth: next.room.floorDepth,
            floorFinish: next.room.floorFinish,
            wallHeight: next.room.wallHeight,
            wallThickness: next.room.wallThickness,
            wallFinish: next.room.wallFinish,
            wallsHidden: next.room.wallsHidden,
          },
        });

        const byId = new Map(next.items.map((item) => [item.id, item]));
        const ordered = this.parentFirst(next.items, byId);
        for (const item of ordered) {
          const data = this.itemData(item);
          await tx.item.upsert({
            where: { id: item.id },
            create: data,
            update: { ...data, retiredAt: null },
          });
        }
        if (retireIds.length) {
          await tx.item.updateMany({
            where: { id: { in: retireIds } },
            data: { retiredAt: new Date() },
          });
        }
        if (deleteIds.length) {
          await tx.item.deleteMany({ where: { id: { in: deleteIds } } });
        }

        const published = await this.getLiveDocument(tx);
        const version = documentVersion({
          room: published.room!,
          items: published.items,
        });
        await tx.auditLog.create({
          data: {
            admin_id: adminId,
            action: 'layout.publish',
            entity: 'layout',
            diff: toJson({
              base_version: dto.base_version,
              version,
              added: next.items.filter((item) => !oldIds.has(item.id)).map((item) => item.id),
              removed: removedIds,
              retired: retireIds,
            }),
          },
        });
        return {
          changed: true,
          version,
          ...published,
          summary: {
            added: next.items.filter((item) => !oldIds.has(item.id)).map((item) => item.id),
            retired: retireIds,
            deleted: deleteIds,
          },
        };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  }

  private itemData(item: CatalogItemInstance): Prisma.ItemUncheckedCreateInput {
    return {
      id: item.id,
      typeKey: item.typeKey,
      category: item.category,
      name: item.name,
      parentId: item.parentId,
      posX: item.posX,
      posZ: item.posZ,
      elevation: item.elevation,
      rotation: item.rotation,
      width: item.width,
      depth: item.depth,
      height: item.height,
      variant: item.variant ?? null,
      color: item.color ?? null,
      ...(item.props === undefined ? {} : { props: toJson(item.props) }),
      chairCount: item.chairCount ?? null,
      shape: item.shape ?? null,
      status: item.status ?? ItemStatus.AVAILABLE,
    };
  }

  private parentFirst(
    items: readonly CatalogItemInstance[],
    byId: ReadonlyMap<string, CatalogItemInstance>,
  ) {
    const depth = (item: CatalogItemInstance, visited = new Set<string>()): number => {
      if (!item.parentId) return 0;
      if (visited.has(item.id)) throw new BadRequestException('Item parent cycle');
      visited.add(item.id);
      const parent = byId.get(item.parentId);
      return parent ? depth(parent, visited) + 1 : 0;
    };
    return [...items].sort((a, b) => depth(a) - depth(b));
  }
}

type LayoutDocumentDtoLike = {
  base_version: string;
  room: unknown;
  items: unknown[];
};
