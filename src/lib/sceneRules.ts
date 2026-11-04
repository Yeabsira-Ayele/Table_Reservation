import type { Item, ItemTypeDef, Room } from '@/types/table';
import type { LayoutProblem } from '@/types/layout';
import { floorBounds, snapWallMountedItem, worldPosition } from './threeLib/room';
import {
  CHAIR_HALF_WIDTH,
  CHAIR_NEIGHBOR_REACH,
  CHAIR_WIDTH,
  seatPositions,
} from './threeLib/seats';

type Point = [number, number];
interface Collider {
  polygon: Point[];
  neighborPolygon?: Point[];
  item: Item;
  seat: boolean;
  synthetic: boolean;
}

const ROTATION_EPSILON = 0.001;

function rectangle(x: number, z: number, width: number, depth: number, rotation: number): Point[] {
  const angle = (rotation * Math.PI) / 180;
  return [
    [-width / 2, -depth / 2],
    [width / 2, -depth / 2],
    [width / 2, depth / 2],
    [-width / 2, depth / 2],
  ].map(([localX, localZ]) => [
    x + localX * Math.cos(angle) + localZ * Math.sin(angle),
    z - localX * Math.sin(angle) + localZ * Math.cos(angle),
  ]);
}

function polygonFor(item: Item, x: number, z: number, rotation: number, padding = 0): Point[] {
  if (item.shape === 'round') {
    const radius = Math.max(item.width, item.depth) / 2 + padding;
    return Array.from({ length: 24 }, (_, index) => {
      const angle = (index * Math.PI * 2) / 24;
      return [x + Math.cos(angle) * radius, z + Math.sin(angle) * radius];
    });
  }
  return rectangle(x, z, item.width + padding * 2, item.depth + padding * 2, rotation);
}

function projection(polygon: Point[], axis: Point): [number, number] {
  const values = polygon.map(([x, z]) => x * axis[0] + z * axis[1]);
  return [Math.min(...values), Math.max(...values)];
}

function overlaps(a: Point[], b: Point[]): boolean {
  const polygons = [a, b];
  for (const polygon of polygons) {
    for (let index = 0; index < polygon.length; index += 1) {
      const start = polygon[index]!;
      const end = polygon[(index + 1) % polygon.length]!;
      const axis: Point = [-(end[1] - start[1]), end[0] - start[0]];
      const [aMin, aMax] = projection(a, axis);
      const [bMin, bMax] = projection(b, axis);
      if (aMax <= bMin || bMax <= aMin) return false;
    }
  }
  return true;
}

function makeColliders(items: Item[], byId: ReadonlyMap<string, Item>): Collider[] {
  const colliders: Collider[] = [];
  for (const item of items) {
    const position = worldPosition(item, byId);
    colliders.push({
      polygon: polygonFor(item, position.x, position.z, position.rotation, item.category === 'SEAT' ? 0.15 : 0),
      item,
      seat: item.category === 'SEAT',
      synthetic: false,
    });

    if (item.parent_id || item.category !== 'SEATING' || !item.chair_count) continue;
    for (const [x, z, rotation] of seatPositions(item)) {
      const angle = (position.rotation * Math.PI) / 180;
      const worldX = position.x + x * Math.cos(angle) + z * Math.sin(angle);
      const worldZ = position.z - x * Math.sin(angle) + z * Math.cos(angle);
      const neighborCenterReach = CHAIR_NEIGHBOR_REACH - CHAIR_HALF_WIDTH;
      let neighborX = x;
      let neighborZ = z;
      if (item.shape === 'round') {
        const tableRadius = Math.max(item.width, item.depth) / 2;
        const targetRadius = tableRadius + neighborCenterReach;
        const currentRadius = Math.hypot(x, z);
        const ratio = currentRadius ? targetRadius / currentRadius : 0;
        neighborX *= ratio;
        neighborZ *= ratio;
      } else if (Math.abs(z) > item.depth / 2) {
        neighborZ = Math.sign(z) * (item.depth / 2 + neighborCenterReach);
      } else if (Math.abs(x) > item.width / 2) {
        neighborX = Math.sign(x) * (item.width / 2 + neighborCenterReach);
      }
      const neighborWorldX = position.x + neighborX * Math.cos(angle) + neighborZ * Math.sin(angle);
      const neighborWorldZ = position.z - neighborX * Math.sin(angle) + neighborZ * Math.cos(angle);
      const seatRotation = position.rotation + (rotation * 180) / Math.PI;
      colliders.push({
        polygon: rectangle(worldX, worldZ, CHAIR_WIDTH, CHAIR_WIDTH, seatRotation),
        neighborPolygon: rectangle(
          neighborWorldX,
          neighborWorldZ,
          CHAIR_WIDTH,
          CHAIR_WIDTH,
          seatRotation,
        ),
        item,
        seat: true,
        synthetic: true,
      });
    }

  }
  return colliders;
}

function isAncestor(ancestorId: string, item: Item, byId: ReadonlyMap<string, Item>): boolean {
  let parentId = item.parent_id;
  const visited = new Set<string>();
  while (parentId) {
    if (parentId === ancestorId) return true;
    if (visited.has(parentId)) return false;
    visited.add(parentId);
    parentId = byId.get(parentId)?.parent_id ?? null;
  }
  return false;
}

export function validateScenePlacement(
  room: Room,
  items: Item[],
  catalog: ItemTypeDef[],
): LayoutProblem[] {
  const typeByKey = new Map(catalog.map((type) => [type.type_key, type]));
  const byId = new Map(items.map((item) => [item.id, item]));
  const colliders = makeColliders(items, byId);
  const problems: LayoutProblem[] = [];
  const seen = new Set<string>();
  const addProblem = (item: Item, problem: string) => {
    const key = `${item.id}:${problem}`;
    if (seen.has(key)) return;
    seen.add(key);
    problems.push({ item_id: item.id, name: item.name, problem });
  };
  const bounds = floorBounds(room);

  for (const item of items) {
    const type = typeByKey.get(item.type_key);
    if (type?.wall_mounted) {
      const snapped = snapWallMountedItem(item, room, true, byId);
      if (
        Math.abs(snapped.pos_x - item.pos_x) > ROTATION_EPSILON ||
        Math.abs(snapped.pos_z - item.pos_z) > ROTATION_EPSILON ||
        Math.abs(snapped.rotation - item.rotation) > ROTATION_EPSILON
      ) {
        addProblem(item, 'Wall-mounted item must be snapped flush against a wall.');
      }
    }
    const collider = colliders.find((value) => value.item.id === item.id && !value.seat);
    if (!collider) continue;
    const margin = type?.wall_mounted ? 0 : 0.1;
    const outside = collider.polygon.some(
      ([x, z]) =>
        x < bounds.minX + margin ||
        x > bounds.maxX - margin ||
        z < bounds.minZ + margin ||
        z > bounds.maxZ - margin,
    );
    if (outside) addProblem(item, 'Item is outside the floor bounds.');
  }

  for (const collider of colliders.filter((value) => value.seat)) {
    const outside = collider.polygon.some(
      ([x, z]) =>
        x < bounds.minX + 0.1 ||
        x > bounds.maxX - 0.1 ||
        z < bounds.minZ + 0.1 ||
        z > bounds.maxZ - 0.1,
    );
    if (outside) addProblem(collider.item, 'Seating reach is outside the floor bounds.');
  }

  for (let first = 0; first < colliders.length; first += 1) {
    const a = colliders[first]!;
    for (let second = first + 1; second < colliders.length; second += 1) {
      const b = colliders[second]!;
      if (
        (a.item.id === b.item.id && a.synthetic !== b.synthetic) ||
        isAncestor(a.item.id, b.item, byId) ||
        isAncestor(b.item.id, a.item, byId)
      ) continue;
      if (overlaps(a.neighborPolygon ?? a.polygon, b.neighborPolygon ?? b.polygon)) {
        addProblem(a.item, `Overlaps ${b.item.name}.`);
        addProblem(b.item, `Overlaps ${a.item.name}.`);
      }
    }
  }

  return problems;
}
