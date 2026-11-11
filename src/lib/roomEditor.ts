import type { Item, ItemTypeDef, LayoutDocument, Room } from '@/types/table';
import type { LayoutProblem } from '@/types/layout';
import { validateScenePlacement } from './sceneRules';

export interface RoomEditorDocument {
  room: Room;
  items: Item[];
}

export interface History<T> {
  present: T;
  past: T[];
  future: T[];
}

const MAX_HISTORY = 100;
const EDITABLE_ITEM_FIELDS: (keyof Item)[] = [
  'typeKey', 'category', 'name', 'parentId', 'posX', 'posZ', 'elevation',
  'rotation', 'width', 'depth', 'height', 'variant', 'color', 'props',
  'chairCount', 'shape', 'zoneId',
];

export function newItemId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const random = Math.floor(Math.random() * 16);
    return (char === 'x' ? random : (random & 0x3) | 0x8).toString(16);
  });
}

export function documentSignature(document: RoomEditorDocument): string {
  const room = {
    floorWidth: document.room.floorWidth,
    floorDepth: document.room.floorDepth,
    floorFinish: document.room.floorFinish,
    wallHeight: document.room.wallHeight,
    wallThickness: document.room.wallThickness,
    wallFinish: document.room.wallFinish,
    wallsHidden: document.room.wallsHidden,
  };
  const items = document.items
    .map((item) => Object.fromEntries(EDITABLE_ITEM_FIELDS.map((field) => [field, item[field]])))
    .sort((a, b) => String(a.id).localeCompare(String(b.id)));
  return JSON.stringify({ room, items });
}

export function initialHistory<T>(present: T): History<T> {
  return { present, past: [], future: [] };
}

export function commitHistory<T>(history: History<T>, next: T): History<T> {
  return {
    present: next,
    past: [...history.past.slice(-(MAX_HISTORY - 1)), history.present],
    future: [],
  };
}

export function undoHistory<T>(history: History<T>): History<T> {
  const previous = history.past[history.past.length - 1];
  if (previous === undefined) return history;
  return {
    present: previous,
    past: history.past.slice(0, -1),
    future: [history.present, ...history.future],
  };
}

export function redoHistory<T>(history: History<T>): History<T> {
  const next = history.future[0];
  if (next === undefined) return history;
  return {
    present: next,
    past: [...history.past, history.present],
    future: history.future.slice(1),
  };
}

export function descendantsOf(items: readonly Item[], id: string): Item[] {
  const descendants: Item[] = [];
  const pending = [id];
  while (pending.length) {
    const parentId = pending.pop()!;
    const children = items.filter((item) => item.parentId === parentId);
    descendants.push(...children);
    pending.push(...children.map((child) => child.id));
  }
  return descendants;
}

export function deleteItemCascade(document: RoomEditorDocument, id: string): RoomEditorDocument {
  const removed = new Set([id, ...descendantsOf(document.items, id).map((item) => item.id)]);
  return { ...document, items: document.items.filter((item) => !removed.has(item.id)) };
}

export function addCatalogItem(
  document: RoomEditorDocument,
  definition: ItemTypeDef,
  id = newItemId(),
): RoomEditorDocument {
  const sequence = document.items.filter((item) => item.category === definition.category).length + 1;
  const item: Item = {
    id,
    typeKey: definition.typeKey,
    category: definition.category,
    name: `${definition.label} ${sequence}`,
    parentId: null,
    posX: 0,
    posZ: 0,
    elevation: 0,
    rotation: 0,
    ...definition.defaultSize,
    variant: definition.variants?.[0]?.key ?? null,
    color: null,
    props: definition.componentId || definition.defaultProps
      ? { ...definition.defaultProps, ...(definition.componentId ? { componentId: definition.componentId } : {}) }
      : null,
    chairCount: definition.defaultChairs ?? null,
    shape: definition.shape ?? null,
    status: definition.category === 'SEATING' || definition.typeKey === 'waiter'
      ? 'AVAILABLE'
      : undefined,
    zoneId: null,
    retiredAt: null,
    createdAt: '',
    updatedAt: '',
  };
  return { ...document, items: [...document.items, item] };
}

export function patchItem(
  document: RoomEditorDocument,
  id: string,
  patch: Partial<Item>,
  catalog: readonly ItemTypeDef[],
): RoomEditorDocument {
  const current = document.items.find((item) => item.id === id);
  if (!current) return document;
  const definition = catalog.find((type) => type.typeKey === current.typeKey);
  const bounded: Partial<Item> = { ...patch };
  if (definition) {
    for (const dimension of ['width', 'depth', 'height'] as const) {
      if (bounded[dimension] !== undefined) {
        bounded[dimension] = Math.max(
          definition.minSize[dimension],
          Math.min(definition.maxSize[dimension], bounded[dimension]!),
        );
      }
    }
    if (bounded.chairCount !== undefined && bounded.chairCount !== null) {
      bounded.chairCount = Math.max(
        definition.minChairs ?? 0,
        Math.min(definition.maxChairs ?? Number.MAX_SAFE_INTEGER, Math.round(bounded.chairCount)),
      );
    }
  }
  if (bounded.rotation !== undefined) bounded.rotation = Math.round(bounded.rotation);
  return {
    ...document,
    items: document.items.map((item) => item.id === id ? { ...item, ...bounded } : item),
  };
}

export function patchRoom(document: RoomEditorDocument, patch: Partial<Room>): RoomEditorDocument {
  const room = { ...document.room, ...patch };
  for (const dimension of ['floorWidth', 'floorDepth', 'wallHeight'] as const) {
    room[dimension] = Math.max(0.1, room[dimension]);
  }
  room.wallThickness = Math.max(0.01, room.wallThickness);
  if (!room.floorFinish.trim()) room.floorFinish = document.room.floorFinish;
  return { ...document, room };
}

export function publishPayload(document: RoomEditorDocument, baseVersion: string) {
  return {
    base_version: baseVersion,
    room: {
      floorWidth: document.room.floorWidth,
      floorDepth: document.room.floorDepth,
      floorFinish: document.room.floorFinish,
      wallHeight: document.room.wallHeight,
      wallThickness: document.room.wallThickness,
      wallFinish: document.room.wallFinish,
      wallsHidden: document.room.wallsHidden,
    },
    items: document.items.map((item) => ({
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
      variant: item.variant,
      color: item.color,
      props: item.props,
      chairCount: item.chairCount,
      shape: item.shape,
    })),
  };
}

export function validateRoomEditorDocument(
  document: RoomEditorDocument,
  catalog: readonly ItemTypeDef[],
): LayoutProblem[] {
  const problems = validateScenePlacement(
    { room: document.room, items: document.items } satisfies LayoutDocument,
    [...catalog],
  );
  const byId = new Map(document.items.map((item) => [item.id, item]));
  const definitions = new Map(catalog.map((type) => [type.typeKey, type]));
  const add = (item: Item, issue: string) => {
    if (!problems.some((problem) => problem.itemId === item.id && problem.issue === issue)) {
      problems.push({ itemId: item.id, itemName: item.name, issue });
    }
  };
  const names = new Map<string, Item>();

  if (document.items.length > 400) {
    for (const item of document.items.slice(400)) add(item, 'The layout cannot contain more than 400 items.');
  }

  for (const [index, item] of document.items.entries()) {
    if (document.items.findIndex((candidate) => candidate.id === item.id) !== index) {
      add(item, 'Item ids must be unique.');
    }
    const type = definitions.get(item.typeKey);
    if (!type) {
      add(item, `Catalog type "${item.typeKey}" is unavailable.`);
      continue;
    }
    if (item.category !== type.category) add(item, `Category must be ${type.category} for ${type.typeKey}.`);
    for (const dimension of ['width', 'depth', 'height'] as const) {
      if (item[dimension] < type.minSize[dimension] || item[dimension] > type.maxSize[dimension]) {
        add(item, `${dimension} must be between ${type.minSize[dimension]} and ${type.maxSize[dimension]}.`);
      }
    }
    if (item.chairCount !== null && type.minChairs !== undefined && type.maxChairs !== undefined &&
      (item.chairCount < type.minChairs || item.chairCount > type.maxChairs)) {
      add(item, `Chair count must be between ${type.minChairs} and ${type.maxChairs}.`);
    }
    if ((type.category === 'SEATING' || type.category === 'COMPOUND_SEATING') &&
      item.chairCount !== null && (!Number.isInteger(item.chairCount) || type.minChairs === undefined || type.maxChairs === undefined)) {
      add(item, 'Chair count does not meet the catalog limits.');
    }
    if (type.category !== 'SEATING' && type.category !== 'COMPOUND_SEATING' && item.chairCount !== null) {
      add(item, `Chair count is not allowed for ${type.category}.`);
    }
    if (type.shape && item.shape !== null && item.shape !== type.shape) {
      add(item, `Shape must be ${type.shape} for ${type.typeKey}.`);
    }
    if (item.variant && type.variants?.length && !type.variants.some((variant) => variant.key === item.variant)) {
      add(item, `Unknown variant for ${type.typeKey}.`);
    }
    if (item.category === 'SEATING' || item.category === 'SEAT') {
      const normalized = item.name.trim().toLocaleLowerCase();
      if (!normalized) add(item, 'Bookable item names must not be empty.');
      else if (names.has(normalized)) {
        add(item, `Bookable item name must be unique (also used by ${names.get(normalized)!.name}).`);
      } else names.set(normalized, item);
    }
    if (item.parentId) {
      const parent = byId.get(item.parentId);
      if (!parent) add(item, `Parent "${item.parentId}" was not found.`);
      else {
        const parentType = definitions.get(parent.typeKey);
        const allowed = parentType?.childTemplate?.some((child) => child.typeKey === item.typeKey) ?? false;
        if (!allowed) add(item, `${item.typeKey} is not a child type of ${parent.typeKey}.`);
      }
    } else if (type.category === 'SEAT') {
      add(item, 'Seat items must be children of a bar or open kitchen.');
    }
  }
  return problems;
}
