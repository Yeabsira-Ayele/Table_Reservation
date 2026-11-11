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
  ReservationStatus,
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
import { BOOKABLE_CATEGORIES } from '../catalog/bookable-categories.js';
import { PublishLayoutDto, SaveDraftDto } from './dto/layout.dto.js';

const ROOM_ID = 'main';
const DEFAULT_MAX_OBJECTS = 400;

type LayoutRoom = Omit<Room, 'updatedAt'>;
type LayoutDocument = { room: LayoutRoom; items: CatalogItemInstance[] };
type ItemRecord = Record<string, unknown>;
type GeometryProblem = {
  itemId: string;
  itemName: string;
  issue: string;
};
type WorldPlacement = { x: number; z: number; rotation: number };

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
  const props =
    raw.props === undefined || raw.props === null
      ? definition.defaultProps
      : definition.defaultProps && isRecord(raw.props)
        ? { ...definition.defaultProps, ...raw.props }
        : raw.props;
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
    ...(props !== undefined && props !== null ? { props } : {}),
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
  if (BOOKABLE_CATEGORIES.includes(item.category as (typeof BOOKABLE_CATEGORIES)[number])) {
    return item;
  }
  const { status: _status, ...withoutStatus } = item;
  return withoutStatus;
}

function waiterAuditSnapshot(item: CatalogItemInstance | Item) {
  return {
    name: item.name,
    category: item.category,
    posX: item.posX,
    posZ: item.posZ,
    elevation: item.elevation,
    rotation: item.rotation,
    width: item.width,
    depth: item.depth,
    height: item.height,
    props: item.props ?? null,
    status: item.status ?? ItemStatus.AVAILABLE,
  };
}

function maxObjects(): number {
  const configured = Number(process.env.LAYOUT_MAX_OBJECTS ?? DEFAULT_MAX_OBJECTS);
  if (!Number.isInteger(configured) || configured < 1) {
    throw new Error('LAYOUT_MAX_OBJECTS must be a positive integer');
  }
  return configured;
}

function worldPlacements(items: readonly CatalogItemInstance[]) {
  const byId = new Map(items.map((item) => [item.id, item]));
  const placements = new Map<string, WorldPlacement>();
  const place = (item: CatalogItemInstance, seen = new Set<string>()): WorldPlacement => {
    const cached = placements.get(item.id);
    if (cached) return cached;
    if (seen.has(item.id)) throw new BadRequestException('Item parent cycle');
    seen.add(item.id);
    const parent = item.parentId ? byId.get(item.parentId) : undefined;
    if (!parent) {
      const placement = { x: item.posX, z: item.posZ, rotation: item.rotation };
      placements.set(item.id, placement);
      return placement;
    }
    const parentPlacement = place(parent, seen);
    const radians = (parentPlacement.rotation * Math.PI) / 180;
    const placement = {
      x: parentPlacement.x + item.posX * Math.cos(radians) - item.posZ * Math.sin(radians),
      z: parentPlacement.z + item.posX * Math.sin(radians) + item.posZ * Math.cos(radians),
      rotation: parentPlacement.rotation + item.rotation,
    };
    placements.set(item.id, placement);
    return placement;
  };
  for (const item of items) place(item);
  return placements;
}

function snapWallMountedItems(
  room: LayoutRoom,
  source: readonly CatalogItemInstance[],
): CatalogItemInstance[] {
  let items = [...source];
  for (const item of source) {
    if (!getCatalogItem(item.typeKey)?.wallMounted) continue;
    const placements = worldPlacements(items);
    const current = placements.get(item.id)!;
    const parent = item.parentId
      ? placements.get(item.parentId)
      : undefined;
    const halfWidth = room.floorWidth / 2;
    const halfDepth = room.floorDepth / 2;
    const toXWall = Math.max(0, halfWidth - Math.abs(current.x));
    const toZWall = Math.max(0, halfDepth - Math.abs(current.z));
    const widthWall = toXWall < toZWall;
    const side = widthWall ? Math.sign(current.x || 1) : Math.sign(current.z || 1);
    const worldX = widthWall
      ? side * (halfWidth - item.depth / 2)
      : Math.max(-halfWidth + item.width / 2, Math.min(halfWidth - item.width / 2, current.x));
    const worldZ = widthWall
      ? Math.max(-halfDepth + item.width / 2, Math.min(halfDepth - item.width / 2, current.z))
      : side * (halfDepth - item.depth / 2);
    const parentRotation = parent?.rotation ?? 0;
    const offsetX = worldX - (parent?.x ?? 0);
    const offsetZ = worldZ - (parent?.z ?? 0);
    const radians = (-parentRotation * Math.PI) / 180;
    const localX = offsetX * Math.cos(radians) + offsetZ * Math.sin(radians);
    const localZ = -offsetX * Math.sin(radians) + offsetZ * Math.cos(radians);
    const rotation = (((widthWall ? 90 : 0) - parentRotation) % 360 + 360) % 360;
    items = items.map((candidate) =>
      candidate.id === item.id
        ? { ...candidate, posX: localX, posZ: localZ, rotation }
        : candidate,
    );
  }
  return items;
}

function geometryProblems(
  room: LayoutRoom,
  items: readonly CatalogItemInstance[],
): GeometryProblem[] {
  const placements = worldPlacements(items);
  const bounds = new Map<string, { left: number; right: number; front: number; back: number }>();
  const problems: GeometryProblem[] = [];
  const record = (item: CatalogItemInstance, issue: string) => {
    problems.push({
      itemId: item.id,
      itemName: item.name || item.typeKey,
      issue,
    });
  };

  for (const item of items) {
    const placement = placements.get(item.id)!;
    const radians = (placement.rotation * Math.PI) / 180;
    const halfX =
      (Math.abs(Math.cos(radians)) * item.width +
        Math.abs(Math.sin(radians)) * item.depth) /
      2;
    const halfZ =
      (Math.abs(Math.sin(radians)) * item.width +
        Math.abs(Math.cos(radians)) * item.depth) /
      2;
    const box = {
      left: placement.x - halfX,
      right: placement.x + halfX,
      front: placement.z - halfZ,
      back: placement.z + halfZ,
    };
    bounds.set(item.id, box);
    if (
      box.left < -room.floorWidth / 2 ||
      box.right > room.floorWidth / 2 ||
      box.front < -room.floorDepth / 2 ||
      box.back > room.floorDepth / 2
    ) {
      record(item, 'outside_floor');
    }
  }

  for (let first = 0; first < items.length; first += 1) {
    const item = items[first]!;
    if (getCatalogItem(item.typeKey)?.wallMounted) continue;
    for (let second = first + 1; second < items.length; second += 1) {
      const other = items[second]!;
      if (getCatalogItem(other.typeKey)?.wallMounted) continue;
      if (item.parentId === other.id || other.parentId === item.id) continue;
      const a = bounds.get(item.id)!;
      const b = bounds.get(other.id)!;
      if (a.left < b.right && a.right > b.left && a.front < b.back && a.back > b.front) {
        record(item, `overlaps:${other.id}`);
        record(other, `overlaps:${item.id}`);
      }
    }
  }
  return problems;
}

function geometryError(problems: GeometryProblem[]): never {
  throw new BadRequestException({
    message: 'Layout geometry is invalid',
    problems,
  });
}

function documentVersion(document: LayoutDocument): string {
  const items = document.items.map(({ status: _status, ...item }) => item);
  const canonical = JSON.stringify({
    room: document.room,
    items: items.sort((a, b) => a.id.localeCompare(b.id)),
  });
  return createHash('sha256').update(canonical).digest('hex').slice(0, 16);
}

function toCatalogInstance(row: Item): CatalogItemInstance {
  const statusMayBeSet = BOOKABLE_CATEGORIES.includes(
    row.category as (typeof BOOKABLE_CATEGORIES)[number],
  );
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
    if (!Number.isInteger(adminId)) {
      throw new BadRequestException('Authenticated admin id must be an integer');
    }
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
    const [data, live] = await Promise.all([
      this.normalizeDocument(dto),
      this.getLiveDocument(),
    ]);
    // Omit unchanged availability so later publication preserves live toggles.
    const liveStatuses = new Map(
      live.items.map((item) => [item.id, item.status ?? ItemStatus.AVAILABLE]),
    );
    data.items = data.items.map((item) => {
      if (item.status === undefined || item.status !== liveStatuses.get(item.id)) return item;
      const { status: _status, ...withoutStatus } = item;
      return withoutStatus;
    });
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
    const limit = maxObjects();
    if (!Array.isArray(dto.items) || dto.items.length > limit) {
      throw new BadRequestException(`items must be a list of at most ${limit} items`);
    }
    let inputItems = dto.items.map((raw) => {
      if (!isRecord(raw)) throw new BadRequestException('Each item must be an object');
      return normalizeItem(raw);
    });
    const suppliedIds = new Set(inputItems.map((item) => item.id));
    if (suppliedIds.size !== inputItems.length) {
      throw new BadRequestException('Item ids must be unique');
    }
    const cascadingRemovals = new Set<string>();
    let foundRemoval = true;
    while (foundRemoval) {
      foundRemoval = false;
      for (const item of inputItems) {
        if (
          item.parentId &&
          (!suppliedIds.has(item.parentId) || cascadingRemovals.has(item.parentId)) &&
          !cascadingRemovals.has(item.id)
        ) {
          cascadingRemovals.add(item.id);
          foundRemoval = true;
        }
      }
    }
    inputItems = inputItems.filter((item) => !cascadingRemovals.has(item.id));
    const additions: CatalogItemInstance[] = [];
    const replacements = new Map<string, CatalogItemInstance>();
    const removedChildren = new Set<string>();
    for (const item of inputItems) {
      const definition = getCatalogItem(item.typeKey);
      if (!definition?.childTemplate?.length) continue;
      const currentChildren = inputItems.filter(
        (candidate) => candidate.parentId === item.id,
      );
      if (item.category === ItemCategory.COMPOUND_SEATING) {
        const generatedChildren = generateCatalogChildren(item);
        const templates = new Map(
          definition.childTemplate.map((template) => [template.typeKey, template]),
        );
        for (const typeKey of templates.keys()) {
          const templateChildren = currentChildren.filter(
            (child) => child.typeKey === typeKey,
          );
          const generated = generatedChildren.filter(
            (child) => child.typeKey === typeKey,
          );
          if (templates.get(typeKey)?.countFrom !== 'chairCount') {
            if (!templateChildren.length) additions.push(...generated);
            continue;
          }
          const retained = templateChildren.slice(0, generated.length);
          for (const child of templateChildren.slice(generated.length)) {
            removedChildren.add(child.id);
          }
          generated.forEach((child, index) => {
            const existing = retained[index];
            if (!existing) {
              additions.push(child);
              return;
            }
            replacements.set(existing.id, {
              ...child,
              ...existing,
              id: existing.id,
              parentId: item.id,
              posX: child.posX,
              posZ: child.posZ,
            });
          });
        }
      } else {
        const hasTemplateChildren = currentChildren.some((candidate) =>
          definition.childTemplate?.some(
            (template) => template.typeKey === candidate.typeKey,
          ),
        );
        if (!hasTemplateChildren) additions.push(...generateCatalogChildren(item));
      }
    }
    inputItems = inputItems
      .filter((item) => !removedChildren.has(item.id))
      .map((item) => replacements.get(item.id) ?? item);
    const normalizedItems = snapWallMountedItems(
      room,
      [...inputItems, ...additions].map(cleanForDraft),
    );
    if (normalizedItems.length > limit) {
      throw new BadRequestException(`items must be a list of at most ${limit} items`);
    }
    const items = normalizedItems;
    assertValidCatalogItems(items);
    this.assertNoParentCycles(items);
    const problems = geometryProblems(room, items);
    if (problems.length) geometryError(problems);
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
    if (!Number.isInteger(adminId)) {
      throw new BadRequestException('Authenticated admin id must be an integer');
    }
    const [admin, current] = await Promise.all([
      this.prisma.admin.findUnique({
        where: { admin_id: adminId },
        select: { role: true, is_active: true },
      }),
      this.getLiveDocument(),
    ]);
    this.checkRole(admin);

    const currentVersion = current.room
      ? documentVersion({ room: current.room, items: current.items })
      : '0';
    if (dto.base_version !== currentVersion) {
      throw new ConflictException('The layout was changed by someone else. Reload and retry.');
    }
    const next = await this.normalizeDocument(dto);
    const warnings = this.layoutWarnings(next.items);
    const currentStatuses = new Map(current.items.map((item) => [item.id, item.status]));
    const hasExplicitStatusChange = next.items.some(
      (item) => item.status !== undefined && item.status !== currentStatuses.get(item.id),
    );
    if (documentVersion(next) === currentVersion && !hasExplicitStatusChange) {
      const currentStatusById = new Map(
        current.items.map((item) => [item.id, item.status ?? ItemStatus.AVAILABLE]),
      );
      return {
        changed: false,
        version: currentVersion,
        ...next,
        items: next.items.map((item) =>
          item.status === undefined && currentStatusById.has(item.id)
            ? { ...item, status: currentStatusById.get(item.id)! }
            : item,
        ),
        warnings,
      };
    }

    return this.prisma.$transaction(
      async (tx) => {
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(846217309)`;
        const fresh = await this.getLiveDocument(tx);
        const freshVersion = fresh.room
          ? documentVersion({ room: fresh.room, items: fresh.items })
          : '0';
        if (freshVersion !== dto.base_version) {
          throw new ConflictException(
            'The layout was changed by someone else. Reload and retry.',
          );
        }

        const oldRows = await tx.item.findMany({
          where: { retiredAt: null },
        });
        const oldById = new Map(oldRows.map((row) => [row.id, row]));
        const oldIds = new Set(oldRows.map((row) => row.id));
        const nextIds = new Set(next.items.map((item) => item.id));
        const nextById = new Map(next.items.map((item) => [item.id, item]));
        const removedIds = [...oldIds].filter((id) => !nextIds.has(id));
        const changedIds = new Set(removedIds);
        const sizeShrunkIds = new Set<string>();
        for (const oldItem of oldRows) {
          const nextItem = nextById.get(oldItem.id);
          if (
            nextItem &&
            (nextItem.width < oldItem.width ||
              nextItem.depth < oldItem.depth ||
              nextItem.height < oldItem.height)
          ) {
            changedIds.add(oldItem.id);
            sizeShrunkIds.add(oldItem.id);
          }
          if (
            nextItem &&
            (nextItem.chairCount ?? 0) < (oldItem.chairCount ?? 0)
          ) {
            changedIds.add(oldItem.id);
          }
        }
        const parentById = new Map(oldRows.map((row) => [row.id, row.parentId]));
        for (const id of changedIds) {
          let parentId = parentById.get(id) ?? null;
          while (parentId) {
            changedIds.add(parentId);
            parentId = parentById.get(parentId) ?? null;
          }
        }
        for (const oldItem of oldRows) {
          let parentId = oldItem.parentId;
          while (parentId) {
            if (sizeShrunkIds.has(parentId)) {
              changedIds.add(oldItem.id);
              break;
            }
            parentId = parentById.get(parentId) ?? null;
          }
        }
        for (const id of changedIds) {
          for (const oldItem of oldRows) {
            let parentId = oldItem.parentId;
            while (parentId) {
              if (parentId === id) {
                changedIds.add(oldItem.id);
                break;
              }
              parentId = parentById.get(parentId) ?? null;
            }
          }
        }
        const protection = await tx.setting.findUnique({
          where: { key: 'bookingProtectionEnabled' },
        });
        if (protection?.value === true && changedIds.size) {
          const now = new Date(Date.now() + 3 * 60 * 60 * 1000);
          const today = new Date(`${now.toISOString().slice(0, 10)}T00:00:00.000Z`);
          const currentTime = now.toISOString().slice(11, 16);
          const blockingRows = await tx.bookingItem.findMany({
            where: {
              itemId: { in: [...changedIds] },
              group: {
                status: {
                  in: [
                    ReservationStatus.pending,
                    ReservationStatus.confirmed,
                    ReservationStatus.seated,
                  ],
                },
                OR: [
                  { date: { gt: today } },
                  {
                    date: today,
                    startTime: { gt: new Date(`1970-01-01T${currentTime}:00.000Z`) },
                  },
                ],
              },
            },
            select: {
              itemId: true,
              group: {
                select: {
                  id: true,
                  guestName: true,
                  date: true,
                  startTime: true,
                  endTime: true,
                },
              },
            },
          });
          if (blockingRows.length) {
            throw new ConflictException({
              message: 'Publish would affect future bookings',
              blockingBookings: blockingRows.map(({ itemId, group }) => ({
                itemId,
                itemName: oldById.get(itemId)?.name ?? itemId,
                bookingId: group.id,
                guestName: group.guestName,
                date: group.date.toISOString().slice(0, 10),
                startTime: group.startTime.toISOString().slice(11, 16),
                endTime: group.endTime.toISOString().slice(11, 16),
              })),
            });
          }
        }
        const bookingHistory = removedIds.length
          ? await tx.bookingItem.findMany({
              where: { itemId: { in: removedIds } },
              select: { itemId: true },
            })
          : [];
        const retainedIds = new Set(bookingHistory.map((booking) => booking.itemId));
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

        const freshStatuses = new Map(
          fresh.items.map((item) => [item.id, item.status ?? ItemStatus.AVAILABLE]),
        );
        const publishItems = next.items.map((item) =>
          item.status === undefined && freshStatuses.has(item.id)
            ? { ...item, status: freshStatuses.get(item.id)! }
            : item,
        );
        const byId = new Map(publishItems.map((item) => [item.id, item]));
        const ordered = this.parentFirst(publishItems, byId);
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
        const oldWaitresses = new Map(
          oldRows.filter((item) => item.typeKey === 'waiter').map((item) => [item.id, item]),
        );
        const nextWaitresses = new Map(
          publishItems.filter((item) => item.typeKey === 'waiter').map((item) => [item.id, item]),
        );
        const waitressChanges = [...new Set([...oldWaitresses.keys(), ...nextWaitresses.keys()])]
          .flatMap((id) => {
            const oldWaitress = oldWaitresses.get(id);
            const nextWaitress = nextWaitresses.get(id);
            const before = oldWaitress ? waiterAuditSnapshot(oldWaitress) : null;
            const after = nextWaitress ? waiterAuditSnapshot(nextWaitress) : null;
            if (JSON.stringify(before) === JSON.stringify(after)) return [];
            return [{
              action: !oldWaitress ? 'added' : !nextWaitress ? 'removed' : 'updated',
              itemId: id,
              before,
              after,
            }];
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
              ...(waitressChanges.length ? { waitressChanges } : {}),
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
          warnings,
        };
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
        maxWait: 10_000,
        timeout: 60_000,
      },
    );
  }

  private layoutWarnings(items: readonly CatalogItemInstance[]): string[] {
    const warnings: string[] = [];
    if (!items.some((item) => item.typeKey === 'entrance')) {
      warnings.push('No entrance item is present');
    }
    if (
      !items.some((item) =>
        BOOKABLE_CATEGORIES.includes(item.category as (typeof BOOKABLE_CATEGORIES)[number]),
      )
    ) {
      warnings.push('The layout has no bookable items');
    }
    return warnings;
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
