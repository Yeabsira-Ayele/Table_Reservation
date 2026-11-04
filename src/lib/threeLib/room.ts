import type { Item, Room } from '../../types/table';

export type WallSide = 'north' | 'south' | 'west' | 'east';
export interface RoomWall {
  side: WallSide;
  length: number;
  height: number;
  thickness: number;
  x: number;
  z: number;
  rotation: number;
}

export interface WorldPosition {
  x: number;
  z: number;
  rotation: number;
}

export function floorBounds(room: Room) {
  return {
    minX: -room.floor_width / 2,
    maxX: room.floor_width / 2,
    minZ: -room.floor_depth / 2,
    maxZ: room.floor_depth / 2,
  };
}

/** Four derived perimeter walls, with their inner faces on the floor bounds. */
export function deriveRoomWalls(room: Room): RoomWall[] {
  const { minX, maxX, minZ, maxZ } = floorBounds(room);
  const outer = room.wall_thickness / 2;
  return [
    { side: 'north', length: room.floor_width, height: room.wall_height, thickness: room.wall_thickness, x: 0, z: minZ - outer, rotation: 0 },
    { side: 'south', length: room.floor_width, height: room.wall_height, thickness: room.wall_thickness, x: 0, z: maxZ + outer, rotation: 0 },
    { side: 'west', length: room.floor_depth, height: room.wall_height, thickness: room.wall_thickness, x: minX - outer, z: 0, rotation: 0 },
    { side: 'east', length: room.floor_depth, height: room.wall_height, thickness: room.wall_thickness, x: maxX + outer, z: 0, rotation: 0 },
  ];
}

export function worldPosition(
  item: Pick<Item, 'pos_x' | 'pos_z' | 'rotation' | 'parent_id'>,
  byId: ReadonlyMap<string, Item>,
): WorldPosition {
  if (!item.parent_id) return { x: item.pos_x, z: item.pos_z, rotation: item.rotation };
  const parent = byId.get(item.parent_id);
  if (!parent) return { x: item.pos_x, z: item.pos_z, rotation: item.rotation };
  const origin = worldPosition(parent, byId);
  const angle = (origin.rotation * Math.PI) / 180;
  return {
    x: origin.x + item.pos_x * Math.cos(angle) + item.pos_z * Math.sin(angle),
    z: origin.z - item.pos_x * Math.sin(angle) + item.pos_z * Math.cos(angle),
    rotation: origin.rotation + item.rotation,
  };
}

const normalizeRotation = (rotation: number) => ((rotation % 360) + 360) % 360;
const rotationSide: Record<number, WallSide> = {
  0: 'north',
  90: 'west',
  180: 'south',
  270: 'east',
};
const sideRotation: Record<WallSide, number> = {
  north: 0,
  south: 180,
  west: 90,
  east: 270,
};

/** Snap to the wall indicated by a cardinal facing, otherwise choose the nearest wall. */
export function snapWallMountedItem(
  item: Item,
  room: Room,
  wallMounted = true,
  byId: ReadonlyMap<string, Item> = new Map(),
): Item {
  if (!wallMounted) return item;
  const bounds = floorBounds(room);
  const position = worldPosition(item, byId);
  const normalizedRotation = normalizeRotation(position.rotation);
  const roundedRotation = Math.round(normalizedRotation / 90) * 90 % 360;
  const rotationDifference = Math.abs(normalizedRotation - roundedRotation);
  const isCardinal = Math.min(rotationDifference, 360 - rotationDifference) < 0.001;
  const candidates: Array<[WallSide, number]> = [
    ['north', Math.abs(position.z - bounds.minZ)],
    ['south', Math.abs(bounds.maxZ - position.z)],
    ['west', Math.abs(position.x - bounds.minX)],
    ['east', Math.abs(bounds.maxX - position.x)],
  ];
  const side: WallSide = isCardinal
    ? rotationSide[roundedRotation]!
    : candidates.sort((a, b) => a[1] - b[1])[0]![0];

  const horizontal = side === 'north' || side === 'south';
  const length = horizontal ? room.floor_width : room.floor_depth;
  const halfSpan = Math.max(0, length / 2 - item.width / 2);
  let x = Math.max(-halfSpan, Math.min(halfSpan, position.x));
  let z = Math.max(-halfSpan, Math.min(halfSpan, position.z));
  if (side === 'north') z = bounds.minZ + item.depth / 2;
  if (side === 'south') z = bounds.maxZ - item.depth / 2;
  if (side === 'west') x = bounds.minX + item.depth / 2;
  if (side === 'east') x = bounds.maxX - item.depth / 2;

  if (item.parent_id) {
    const parentRotation = position.rotation - item.rotation;
    const angle = (parentRotation * Math.PI) / 180;
    const dx = x - position.x;
    const dz = z - position.z;
    return {
      ...item,
      pos_x: item.pos_x + dx * Math.cos(angle) - dz * Math.sin(angle),
      pos_z: item.pos_z + dx * Math.sin(angle) + dz * Math.cos(angle),
      rotation: sideRotation[side] - parentRotation,
    };
  }
  return { ...item, pos_x: x, pos_z: z, rotation: sideRotation[side] };
}
