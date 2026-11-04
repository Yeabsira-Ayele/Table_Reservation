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
    minX: -room.floorWidth / 2,
    maxX: room.floorWidth / 2,
    minZ: -room.floorDepth / 2,
    maxZ: room.floorDepth / 2,
  };
}

/** Four derived perimeter walls, with their inner faces on the floor bounds. */
export function deriveRoomWalls(room: Room): RoomWall[] {
  const { minX, maxX, minZ, maxZ } = floorBounds(room);
  const halfThickness = room.wallThickness / 2;
  return [
    { side: 'north', length: room.floorWidth, height: room.wallHeight, thickness: room.wallThickness, x: 0, z: minZ - halfThickness, rotation: 0 },
    { side: 'south', length: room.floorWidth, height: room.wallHeight, thickness: room.wallThickness, x: 0, z: maxZ + halfThickness, rotation: 0 },
    { side: 'west', length: room.floorDepth, height: room.wallHeight, thickness: room.wallThickness, x: minX - halfThickness, z: 0, rotation: 0 },
    { side: 'east', length: room.floorDepth, height: room.wallHeight, thickness: room.wallThickness, x: maxX + halfThickness, z: 0, rotation: 0 },
  ];
}

export function worldPosition(
  item: Pick<Item, 'posX' | 'posZ' | 'rotation' | 'parentId'>,
  byId: ReadonlyMap<string, Item>,
): WorldPosition {
  const resolve = (
    current: Pick<Item, 'posX' | 'posZ' | 'rotation' | 'parentId'>,
    visiting: Set<string>,
  ): WorldPosition => {
    if (!current.parentId) return { x: current.posX, z: current.posZ, rotation: current.rotation };
    if (visiting.has(current.parentId)) throw new Error('The item hierarchy contains a cycle.');
    const parent = byId.get(current.parentId);
    if (!parent) throw new Error(`Item parent "${current.parentId}" was not found.`);
    visiting.add(current.parentId);
    const origin = resolve(parent, visiting);
    visiting.delete(current.parentId);
    const angle = (origin.rotation * Math.PI) / 180;
    return {
      x: origin.x + current.posX * Math.cos(angle) + current.posZ * Math.sin(angle),
      z: origin.z - current.posX * Math.sin(angle) + current.posZ * Math.cos(angle),
      rotation: origin.rotation + current.rotation,
    };
  };
  return resolve(item, new Set());
}

const sideRotation: Record<WallSide, number> = {
  north: 0,
  south: 180,
  west: 90,
  east: 270,
};

/** Match the backend's nearest-wall choice and orient the item into the room. */
export function snapWallMountedItem(
  item: Item,
  room: Room,
  wallMounted = true,
  byId: ReadonlyMap<string, Item> = new Map(),
): Item {
  if (!wallMounted) return item;
  const bounds = floorBounds(room);
  const position = worldPosition(item, byId);
  const halfWidth = room.floorWidth / 2;
  const halfDepth = room.floorDepth / 2;
  const distanceToXWall = Math.max(0, halfWidth - Math.abs(position.x));
  const distanceToZWall = Math.max(0, halfDepth - Math.abs(position.z));
  const widthWall = distanceToXWall < distanceToZWall;
  const side: WallSide = widthWall
    ? position.x < 0 ? 'west' : 'east'
    : position.z < 0 ? 'north' : 'south';
  const horizontal = !widthWall;
  const spanLimit = horizontal
    ? Math.max(0, halfWidth - item.width / 2)
    : Math.max(0, halfDepth - item.width / 2);
  const along = horizontal ? position.x : position.z;
  const clampedAlong = Math.max(-spanLimit, Math.min(spanLimit, along));
  const x = widthWall
    ? (side === 'west' ? bounds.minX + item.depth / 2 : bounds.maxX - item.depth / 2)
    : clampedAlong;
  const z = widthWall
    ? clampedAlong
    : (side === 'north' ? bounds.minZ + item.depth / 2 : bounds.maxZ - item.depth / 2);

  if (!item.parentId) return { ...item, posX: x, posZ: z, rotation: sideRotation[side] };

  const parent = byId.get(item.parentId);
  if (!parent) throw new Error(`Item parent "${item.parentId}" was not found.`);
  const parentWorld = worldPosition(parent, byId);
  const angle = (parentWorld.rotation * Math.PI) / 180;
  const dx = x - parentWorld.x;
  const dz = z - parentWorld.z;
  return {
    ...item,
    posX: dx * Math.cos(angle) - dz * Math.sin(angle),
    posZ: dx * Math.sin(angle) + dz * Math.cos(angle),
    rotation: sideRotation[side] - parentWorld.rotation,
  };
}
