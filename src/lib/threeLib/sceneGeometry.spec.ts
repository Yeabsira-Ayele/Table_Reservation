import { describe, expect, it } from 'vitest';
import type { Item, ItemTypeDef, LayoutDocument, Room } from '@/types/table';
import { deriveRoomWalls, snapWallMountedItem, worldPosition } from './room';
import { seatPositions } from './seats';
import { validateScenePlacement } from '../sceneRules';

const room: Room = {
  id: 'main',
  floorWidth: 10,
  floorDepth: 8,
  floorFinish: 'wood',
  wallHeight: 3,
  wallThickness: 0.2,
  wallFinish: null,
  wallsHidden: false,
  updatedAt: '2026-01-01T00:00:00.000Z',
};

function item(overrides: Partial<Item> = {}): Item {
  return {
    id: 'item-1',
    typeKey: 'table-4',
    category: 'SEATING',
    name: 'Table 1',
    parentId: null,
    posX: 0,
    posZ: 0,
    elevation: 0,
    rotation: 0,
    width: 1.5,
    depth: 0.9,
    height: 0.75,
    variant: null,
    color: null,
    props: null,
    chairCount: 2,
    shape: 'rect',
    status: 'AVAILABLE',
    zoneId: null,
    retiredAt: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

const catalog: ItemTypeDef[] = [
  {
    typeKey: 'table-4',
    label: 'Table for 4',
    category: 'SEATING',
    defaultSize: { width: 1.5, depth: 0.9, height: 0.75 },
    minSize: { width: 0.5, depth: 0.5, height: 0.35 },
    maxSize: { width: 5, depth: 5, height: 2 },
    defaultChairs: 2,
    modelBuilder: 'tableForFour',
  },
  {
    typeKey: 'entrance',
    label: 'Entrance',
    category: 'DECOR',
    defaultSize: { width: 2, depth: 0.4, height: 2.5 },
    minSize: { width: 0.1, depth: 0.05, height: 0.1 },
    maxSize: { width: 20, depth: 10, height: 10 },
    wallMounted: true,
    modelBuilder: 'entrance',
  },
];

function layout(items: Item[], roomOverride: Room | null = room): LayoutDocument {
  return { room: roomOverride, items };
}

describe('seatPositions', () => {
  it('places exactly the requested number of rectangular and round seats', () => {
    for (let count = 0; count <= 12; count += 1) {
      expect(seatPositions({ chairCount: count, shape: 'rect', width: 1.8, depth: 1 }).length).toBe(count);
      expect(seatPositions({ chairCount: count, shape: 'round', width: 1.4, depth: 1.4 }).length).toBe(count);
    }
  });

  it('increases spacing between rectangular and round chairs', () => {
    const rectangular = seatPositions({ chairCount: 4, shape: 'rect', width: 2, depth: 1 });
    expect(Math.abs(rectangular[0][0] - rectangular[1][0])).toBeCloseTo(1.375);
    expect(Math.abs(rectangular[0][1])).toBeGreaterThan(1 / 2 + 0.395);

    const round = seatPositions({ chairCount: 4, shape: 'round', width: 2, depth: 2 });
    expect(Math.hypot(round[0][0], round[0][1])).toBeCloseTo((1 + 0.395) * 1.5);
  });
});

describe('room geometry', () => {
  it('derives four walls from the floor dimensions and editable wall values', () => {
    const walls = deriveRoomWalls(room);
    expect(walls.map((wall) => wall.length)).toEqual([10, 10, 8, 8]);
    expect(walls.map((wall) => wall.side)).toEqual(['north', 'south', 'west', 'east']);
    expect(walls[0]).toMatchObject({ x: 0, z: -4.1, height: 3, thickness: 0.2 });
  });

  it('snaps to the nearest wall, faces inward, clamps along it, and is idempotent', () => {
    const entrance = item({
      id: 'entrance',
      typeKey: 'entrance',
      category: 'DECOR',
      name: 'Entrance',
      posX: 8,
      posZ: 0,
      rotation: 0,
      width: 2,
      depth: 0.4,
      chairCount: null,
      shape: null,
    });
    const snapped = snapWallMountedItem(entrance, room);
    expect(snapped).toMatchObject({ posX: 4.8, posZ: 0, rotation: 270 });
    expect(snapWallMountedItem(snapped, room)).toEqual(snapped);
  });

  it('chooses the nearest wall for a non-cardinal facing', () => {
    const entrance = item({
      id: 'entrance',
      typeKey: 'entrance',
      category: 'DECOR',
      name: 'Entrance',
      posX: -4.8,
      posZ: 0,
      rotation: 45,
      width: 2,
      depth: 0.4,
      chairCount: null,
      shape: null,
    });
    expect(snapWallMountedItem(entrance, room)).toMatchObject({ posX: -4.8, posZ: 0, rotation: 90 });
  });

  it('faces inward from both z-facing walls', () => {
    const north = item({ typeKey: 'entrance', category: 'DECOR', posZ: -3.9, width: 2, depth: 0.4, chairCount: null });
    const south = item({ typeKey: 'entrance', category: 'DECOR', posZ: 3.9, width: 2, depth: 0.4, chairCount: null });
    expect(snapWallMountedItem(north, room)).toMatchObject({ posZ: -3.8, rotation: 0 });
    expect(snapWallMountedItem(south, room)).toMatchObject({ posZ: 3.8, rotation: 180 });
  });

  it('re-snaps against a resized floor and preserves local child transforms', () => {
    const entrance = item({
      id: 'entrance',
      typeKey: 'entrance',
      category: 'DECOR',
      name: 'Entrance',
      posX: 4,
      posZ: 0,
      rotation: 0,
      width: 2,
      depth: 0.4,
      chairCount: null,
      shape: null,
    });
    const resized = { ...room, floorWidth: 6 };
    expect(snapWallMountedItem(entrance, resized)).toMatchObject({ posX: 2.8, posZ: 0, rotation: 270 });

    const parent = item({ id: 'parent', rotation: 90 });
    const child = item({ id: 'child', parentId: 'parent', posX: 1, posZ: 0, rotation: 0 });
    const worldChild = worldPosition(child, new Map([[parent.id, parent], [child.id, child]]));
    expect(worldChild.x).toBeCloseTo(0);
    expect(worldChild.z).toBeCloseTo(-1);
    expect(worldChild.rotation).toBe(90);
  });
});

describe('scene placement rules', () => {
  it('reports items outside the floor and overlapping separate root items', () => {
    const problems = validateScenePlacement(layout([
      item({ posX: 4.8 }),
      item({ id: 'item-2', name: 'Table 2', posX: 0 }),
      item({ id: 'item-3', name: 'Table 3', posX: 0.9 }),
    ]), catalog);
    expect(problems.some((problem) => problem.itemId === 'item-1' && problem.issue.includes('outside'))).toBe(true);
    expect(problems.some((problem) => problem.issue.includes('Overlaps'))).toBe(true);
  });

  it('treats children as part of their root assembly', () => {
    const parent = item({ id: 'parent', name: 'Bar', category: 'COMPOUND_SEATING', chairCount: null });
    const child = item({
      id: 'child',
      name: 'Bar seat',
      typeKey: 'bar-seat',
      category: 'SEAT',
      parentId: parent.id,
      posX: 0,
      posZ: 1,
      width: 0.45,
      depth: 0.45,
      chairCount: null,
    });
    const neighbor = item({ id: 'neighbor', name: 'Nearby table', posX: 0.7, posZ: 1 });
    const problems = validateScenePlacement(layout([parent, child, neighbor]), catalog);
    expect(problems).toContainEqual(
      expect.objectContaining({ itemId: 'parent', issue: 'Overlaps Nearby table.' }),
    );
  });

  it('does not check wall-mounted items against other roots for overlap', () => {
    const wallItem = item({
      id: 'entrance',
      typeKey: 'entrance',
      category: 'DECOR',
      name: 'Entrance',
      posX: 0,
      posZ: -3.3,
      width: 2,
      depth: 0.4,
      chairCount: null,
      shape: null,
    });
    const neighbor = item({ id: 'neighbor', name: 'Nearby table', posZ: -3.3 });
    const problems = validateScenePlacement(layout([neighbor, wallItem]), catalog);
    expect(problems.filter((problem) => problem.issue.includes('Overlaps'))).toEqual([]);
  });

  it('does not report placement problems before a room is published', () => {
    expect(validateScenePlacement(layout([item()], null), catalog)).toEqual([]);
  });
});
