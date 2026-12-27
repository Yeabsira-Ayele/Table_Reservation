import { ITEM_CATEGORIES, type Item, type ItemCategory, type ItemStatus, type LayoutDocument, type Room } from '@/types/table';

type Raw = Record<string, unknown>;

export const PUBLIC_LAYOUT_UPDATED_EVENT = 'restaurant:public-layout-updated';
export const PUBLIC_LAYOUT_UPDATED_STORAGE_KEY = 'restaurant:public-layout-updated';

export function announcePublicLayoutUpdated() {
  if (typeof window === 'undefined') return;

  window.dispatchEvent(new Event(PUBLIC_LAYOUT_UPDATED_EVENT));
  try {
    window.localStorage.setItem(PUBLIC_LAYOUT_UPDATED_STORAGE_KEY, String(Date.now()));
  } catch (error) {
    console.warn('Could not notify other tabs that the public layout changed.', error);
  }
}

export const DEFAULT_ROOM: Room = {
  id: 'unpublished-room',
  floorWidth: 20,
  floorDepth: 23,
  floorFinish: 'oak',
  wallHeight: 3,
  wallThickness: 0.2,
  wallFinish: null,
  wallsHidden: false,
  updatedAt: '',
};

export function layoutDocumentsEqual(left: LayoutDocument, right: LayoutDocument): boolean {
  return left === right || JSON.stringify(left) === JSON.stringify(right);
}

export function layoutStructureKey(layout: LayoutDocument): string {
  const room = layout.room ? { ...layout.room, updatedAt: undefined } : null;
  const items = [...layout.items]
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((item) => {
      const signature = { ...item, createdAt: undefined, updatedAt: undefined };
      if (item.typeKey !== 'waiter') signature.status = undefined;
      return signature;
    });
  return JSON.stringify({ room, items });
}

export function layoutStructuresEqual(left: LayoutDocument, right: LayoutDocument): boolean {
  return left === right || layoutStructureKey(left) === layoutStructureKey(right);
}

function objectValue(value: unknown, message: string): Raw {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error(message);
  return value as Raw;
}

function stringField(value: unknown, field: string): string {
  if (typeof value !== 'string') throw new Error(`The scene response has an invalid ${field}.`);
  return value;
}

function numberField(value: unknown, field: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error(`The scene response has an invalid ${field}.`);
  }
  return value;
}

function nullableString(value: unknown, field: string, item?: Raw): string | null {
  if (value === undefined || value === null) return null;
  if (typeof value !== 'string') {
    const itemContext = item
      ? ` for item ${JSON.stringify(item.id)} (${JSON.stringify(item.name)})`
      : '';
    throw new Error(
      `The scene response has an invalid ${field}${itemContext}: ${JSON.stringify(value)}.`,
    );
  }
  return value;
}

export function normalizeRoom(value: unknown): Room {
  const raw = objectValue(value, 'The scene response contains an invalid room.');
  const wallFinish = nullableString(raw.wallFinish, 'wall finish');
  if (typeof raw.wallsHidden !== 'boolean') {
    throw new Error('The scene response has an invalid wallsHidden value.');
  }
  return {
    id: stringField(raw.id, 'room id'),
    floorWidth: numberField(raw.floorWidth, 'floor width'),
    floorDepth: numberField(raw.floorDepth, 'floor depth'),
    floorFinish: stringField(raw.floorFinish, 'floor finish'),
    wallHeight: numberField(raw.wallHeight, 'wall height'),
    wallThickness: numberField(raw.wallThickness, 'wall thickness'),
    wallFinish,
    wallsHidden: raw.wallsHidden,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : '',
  };
}

export function normalizeItem(value: unknown): Item {
  const raw = objectValue(value, 'The scene response contains an invalid item.');
  if (typeof raw.category !== 'string' || !ITEM_CATEGORIES.includes(raw.category as ItemCategory)) {
    throw new Error('The scene response contains an item with an invalid category.');
  }
  if (raw.status !== undefined && raw.status !== null && raw.status !== 'AVAILABLE' && raw.status !== 'UNAVAILABLE') {
    throw new Error('The scene response contains an item with an invalid status.');
  }
  if (raw.props !== undefined && raw.props !== null && (typeof raw.props !== 'object' || Array.isArray(raw.props))) {
    throw new Error('The scene response contains invalid item properties.');
  }
  if (raw.retiredAt !== undefined && raw.retiredAt !== null) {
    throw new Error('The scene response contains a retired item.');
  }

  const parentId = raw.parentId;
  const variant = nullableString(raw.variant, 'variant', raw);
  const color = nullableString(raw.color, 'color', raw);
  const shape = nullableString(raw.shape, 'shape', raw);
  const zoneIdValue = raw.zoneId;
  let zoneId: string | null;
  if (zoneIdValue === undefined || zoneIdValue === null) {
    zoneId = null;
  } else if (typeof zoneIdValue === 'number') {
    zoneId = String(zoneIdValue);
  } else {
    zoneId = nullableString(zoneIdValue, 'zoneId', raw);
  }
  const props = raw.props;
  const item: Item = {
    id: stringField(raw.id, 'item id'),
    typeKey: stringField(raw.typeKey, 'item typeKey'),
    category: raw.category as ItemCategory,
    name: stringField(raw.name, 'item name'),
    parentId: parentId === null ? null : stringField(parentId, 'item parentId'),
    posX: numberField(raw.posX, 'item x position'),
    posZ: numberField(raw.posZ, 'item z position'),
    elevation: numberField(raw.elevation, 'item elevation'),
    rotation: numberField(raw.rotation, 'item rotation'),
    width: numberField(raw.width, 'item width'),
    depth: numberField(raw.depth, 'item depth'),
    height: numberField(raw.height, 'item height'),
    variant,
    color,
    props,
    chairCount: raw.chairCount === undefined || raw.chairCount === null
      ? null
      : numberField(raw.chairCount, 'item chairCount'),
    shape,
    zoneId,
    retiredAt: null,
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : '',
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : '',
  };
  if (raw.status !== undefined) item.status = raw.status as ItemStatus | null;
  return item;
}

export async function fetchLayout(): Promise<LayoutDocument> {
  const response = await fetch('/api/public/layout', { cache: 'no-store' });
  const text = await response.text();
  let value: unknown = null;
  if (text) {
    try {
      value = JSON.parse(text);
    } catch {
      throw new Error('The scene response is not valid JSON.');
    }
  }
  if (!response.ok) {
    const message = objectValue(value, 'The scene response is invalid.');
    throw new Error(
      typeof message.message === 'string'
        ? message.message
        : `Could not load the published layout (HTTP ${response.status}).`,
    );
  }

  const raw = objectValue(value, 'The scene response is invalid.');
  if (!Array.isArray(raw.items)) throw new Error('The scene response is missing its items.');
  return {
    room: raw.room === null ? null : normalizeRoom(raw.room),
    items: raw.items.map(normalizeItem),
  };
}
