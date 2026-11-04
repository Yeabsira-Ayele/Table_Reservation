import { api } from './api';
import { ITEM_CATEGORIES, type Item, type LayoutResponse, type Room } from '@/types/table';

type Raw = Record<string, unknown>;

const read = (row: Raw, snake: string, camel: string) => row[snake] ?? row[camel];
const numberField = (value: unknown, field: string) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) throw new Error(`The layout response has an invalid ${field}.`);
  return parsed;
};

export function normalizeRoom(value: unknown): Room {
  if (!value || typeof value !== 'object') throw new Error('The layout response is missing its room.');
  const raw = value as Raw;
  const floorFinish = read(raw, 'floor_finish', 'floorFinish');
  const wallsHidden = read(raw, 'walls_hidden', 'wallsHidden');
  if (typeof floorFinish !== 'string' || typeof wallsHidden !== 'boolean') {
    throw new Error('The layout response has invalid room finishes or wall visibility.');
  }
  const wallFinish = read(raw, 'wall_finish', 'wallFinish');
  if (wallFinish !== null && wallFinish !== undefined && typeof wallFinish !== 'string') {
    throw new Error('The layout response has an invalid wall finish.');
  }
  return {
    floor_width: numberField(read(raw, 'floor_width', 'floorWidth'), 'floor width'),
    floor_depth: numberField(read(raw, 'floor_depth', 'floorDepth'), 'floor depth'),
    floor_finish: floorFinish,
    wall_height: numberField(read(raw, 'wall_height', 'wallHeight'), 'wall height'),
    wall_thickness: numberField(read(raw, 'wall_thickness', 'wallThickness'), 'wall thickness'),
    wall_finish: (wallFinish as string | null) ?? null,
    walls_hidden: wallsHidden,
  };
}

export function normalizeItem(value: unknown): Item {
  if (!value || typeof value !== 'object') throw new Error('The layout response contains an invalid item.');
  const raw = value as Raw;
  const category = raw.category;
  if (typeof category !== 'string' || !ITEM_CATEGORIES.some((candidate) => candidate === category)) {
    throw new Error('The layout response contains an item with an invalid category.');
  }
  const statusValue = String(raw.status).toLowerCase();
  if (statusValue !== 'available' && statusValue !== 'unavailable') {
    throw new Error('The layout response contains an item with an invalid status.');
  }
  const shape = raw.shape;
  if (shape !== null && shape !== undefined && shape !== 'rect' && shape !== 'round') {
    throw new Error('The layout response contains an item with an invalid shape.');
  }
  const props = raw.props;
  if (props !== null && props !== undefined && (typeof props !== 'object' || Array.isArray(props))) {
    throw new Error('The layout response contains invalid item properties.');
  }
  const id = raw.id;
  const typeKey = read(raw, 'type_key', 'typeKey');
  const name = raw.name;
  if (typeof id !== 'string' || typeof typeKey !== 'string' || typeof name !== 'string') {
    throw new Error('The layout response contains an item without its identity fields.');
  }
  return {
    id,
    type_key: typeKey,
    category: category as Item['category'],
    name,
    parent_id: (read(raw, 'parent_id', 'parentId') as string | null) ?? null,
    pos_x: numberField(read(raw, 'pos_x', 'posX'), 'item x position'),
    pos_z: numberField(read(raw, 'pos_z', 'posZ'), 'item z position'),
    elevation: numberField(raw.elevation, 'item elevation'),
    rotation: numberField(raw.rotation, 'item rotation'),
    width: numberField(raw.width, 'item width'),
    depth: numberField(raw.depth, 'item depth'),
    height: numberField(raw.height, 'item height'),
    variant: (raw.variant as string | null) ?? null,
    color: (raw.color as string | null) ?? null,
    props: (props as Record<string, unknown> | null) ?? null,
    chair_count: (read(raw, 'chair_count', 'chairCount') as number | null) ?? null,
    shape: (shape as Item['shape']) ?? null,
    status: statusValue,
    zone_id: (read(raw, 'zone_id', 'zoneId') as string | null) ?? null,
  };
}

export async function fetchLayout(): Promise<LayoutResponse> {
  const value = await api<unknown>('/layout');
  if (!value || typeof value !== 'object') throw new Error('The layout response is invalid.');
  const raw = value as Raw;
  if (!Array.isArray(raw.items)) throw new Error('The layout response is missing its items.');
  if (typeof raw.version !== 'string' || !raw.version) throw new Error('The layout response is missing its version.');
  return {
    version: raw.version,
    room: normalizeRoom(raw.room),
    items: raw.items.map(normalizeItem),
  };
}
