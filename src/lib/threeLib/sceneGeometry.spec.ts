import { describe, expect, it } from 'vitest';
import type { Item, ItemTypeDef, Room } from '@/types/table';
import { deriveRoomWalls, snapWallMountedItem, worldPosition } from './room';
import { seatPositions } from './seats';
import { validateScenePlacement } from '../sceneRules';
import { itemFootprint } from './layout';

const room: Room = {
  floor_width: 10,
  floor_depth: 8,
  floor_finish: 'oak',
  wall_height: 3,
  wall_thickness: 0.2,
  wall_finish: null,
  walls_hidden: false,
};

function item(overrides: Partial<Item> = {}): Item {
  return {
    id: 'item-1',
    type_key: 'table-4',
    category: 'SEATING',
    name: 'Table 1',
    parent_id: null,
    pos_x: 0,
    pos_z: 0,
    elevation: 0,
    rotation: 0,
    width: 1.5,
    depth: 0.9,
    height: 0.75,
    variant: null,
    color: null,
    props: null,
    chair_count: 2,
    shape: 'rect',
    status: 'available',
    zone_id: null,
    ...overrides,
  };
}

const catalog: ItemTypeDef[] = [
  {
    type_key: 'table-4',
    label: 'Table for 4',
    category: 'SEATING',
    default_size: { width: 1.5, depth: 0.9, height: 0.75 },
    min_size: { width: 0.5, depth: 0.5, height: 0.35 },
    max_size: { width: 5, depth: 5, height: 2 },
    default_chairs: 2,
    model_builder: 'tableForFour',
  },
  {
    type_key: 'entrance',
    label: 'Entrance',
    category: 'DECOR',
    default_size: { width: 2, depth: 0.4, height: 2.5 },
    min_size: { width: 0.1, depth: 0.05, height: 0.1 },
    max_size: { width: 20, depth: 10, height: 10 },
    wall_mounted: true,
    model_builder: 'entrance',
  },
];

describe('seatPositions', () => {
  it('places exactly the requested number of rectangular and round seats', () => {
    for (let count = 0; count <= 12; count += 1) {
      expect(seatPositions({ chair_count: count, shape: 'rect', width: 1.8, depth: 1 }).length).toBe(count);
      expect(seatPositions({ chair_count: count, shape: 'round', width: 1.4, depth: 1.4 }).length).toBe(count);
    }
  });

  it('grows catalog dimensions using the model-specific chair growth rule', () => {
    const tableType = catalog[0]!;
    expect(itemFootprint(tableType, 4)).toEqual({ width: 1.8, depth: 0.9 });
  });
});

describe('room geometry', () => {
  it('derives four walls from the floor dimensions and editable wall values', () => {
    const walls = deriveRoomWalls(room);
    expect(walls.map((wall) => wall.length)).toEqual([10, 10, 8, 8]);
    expect(walls.map((wall) => wall.side)).toEqual(['north', 'south', 'west', 'east']);
    expect(walls[0]).toMatchObject({ x: 0, z: -4.1, height: 3, thickness: 0.2 });
  });

  it('snaps on the facing wall, clamps along it, and is idempotent', () => {
    const entrance = item({
      id: 'entrance',
      type_key: 'entrance',
      category: 'DECOR',
      name: 'Entrance',
      pos_x: 8,
      pos_z: 0,
      rotation: 0,
      width: 2,
      depth: 0.4,
      chair_count: null,
      shape: null,
    });
    const snapped = snapWallMountedItem(entrance, room);
    expect(snapped).toMatchObject({ pos_x: 4, pos_z: -3.8, rotation: 0 });
    expect(snapWallMountedItem(snapped, room)).toEqual(snapped);
  });

  it('chooses the nearest wall for a non-cardinal facing', () => {
    const entrance = item({
      id: 'entrance',
      type_key: 'entrance',
      category: 'DECOR',
      name: 'Entrance',
      pos_x: -4.8,
      pos_z: 0,
      rotation: 45,
      width: 2,
      depth: 0.4,
      chair_count: null,
      shape: null,
    });
    expect(snapWallMountedItem(entrance, room).rotation).toBe(90);
  });

  it('re-snaps against a resized floor and preserves local child transforms', () => {
    const entrance = item({
      id: 'entrance',
      type_key: 'entrance',
      category: 'DECOR',
      name: 'Entrance',
      pos_x: 4,
      pos_z: 0,
      rotation: 0,
      width: 2,
      depth: 0.4,
      chair_count: null,
      shape: null,
    });
    const resized = { ...room, floor_width: 6 };
    expect(snapWallMountedItem(entrance, resized)).toMatchObject({ pos_x: 2, pos_z: -3.8 });

    const parent = item({ id: 'parent', rotation: 90 });
    const child = item({ id: 'child', parent_id: 'parent', pos_x: 1, pos_z: 0, rotation: 0 });
    const worldChild = worldPosition(child, new Map([[parent.id, parent], [child.id, child]]));
    expect(worldChild.x).toBeCloseTo(0);
    expect(worldChild.z).toBeCloseTo(-1);
    expect(worldChild.rotation).toBe(90);
  });
});

describe('scene placement rules', () => {
  it('reports an item outside the live floor bounds and overlapping a neighbour', () => {
    const problems = validateScenePlacement(room, [
      item({ pos_x: 4.8 }),
      item({ id: 'item-2', name: 'Table 2', pos_x: 0 }),
      item({ id: 'item-3', name: 'Table 3', pos_x: 0.9 }),
    ], catalog);
    expect(problems.some((problem) => problem.item_id === 'item-1' && problem.problem.includes('outside'))).toBe(true);
    expect(problems.some((problem) => problem.problem.includes('Overlaps'))).toBe(true);
  });

  it('requires wall-mounted catalog items to be snapped to the facing wall', () => {
    const unsnappedEntrance = item({
      id: 'entrance',
      type_key: 'entrance',
      category: 'DECOR',
      name: 'Entrance',
      pos_x: 0,
      pos_z: 0,
      width: 2,
      depth: 0.4,
      chair_count: null,
      shape: null,
    });
    expect(validateScenePlacement(room, [unsnappedEntrance], catalog)).toEqual([
      expect.objectContaining({ item_id: 'entrance', problem: expect.stringContaining('snapped') }),
    ]);
  });
});
