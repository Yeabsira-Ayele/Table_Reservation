import type { Item, ItemTypeDef, LayoutDocument } from '@/types/table';
import type { LayoutProblem } from '@/types/layout';
import { floorBounds, snapWallMountedItem, worldPosition } from './threeLib/room';

interface Bounds {
  left: number;
  right: number;
  front: number;
  back: number;
}
interface ItemFootprint {
  item: Item;
  bounds: Bounds;
}

function boundsFor(item: Item, x: number, z: number, rotation: number): Bounds {
  const radians = (rotation * Math.PI) / 180;
  const halfWidth =
    (Math.abs(Math.cos(radians)) * item.width +
      Math.abs(Math.sin(radians)) * item.depth) /
    2;
  const halfDepth =
    (Math.abs(Math.sin(radians)) * item.width +
      Math.abs(Math.cos(radians)) * item.depth) /
    2;
  return {
    left: x - halfWidth,
    right: x + halfWidth,
    front: z - halfDepth,
    back: z + halfDepth,
  };
}

function overlaps(first: Bounds, second: Bounds): boolean {
  return (
    first.left < second.right &&
    first.right > second.left &&
    first.front < second.back &&
    first.back > second.front
  );
}

function rootOf(
  item: Item,
  byId: ReadonlyMap<string, Item>,
): { root: Item; problem?: string } {
  let root = item;
  let parentId = item.parentId;
  const visited = new Set([item.id]);
  while (parentId) {
    if (visited.has(parentId)) return { root, problem: 'The item hierarchy contains a cycle.' };
    visited.add(parentId);
    const parent = byId.get(parentId);
    if (!parent) return { root, problem: `Parent "${parentId}" was not found.` };
    root = parent;
    parentId = parent.parentId;
  }
  return { root };
}

function isOutside(box: Bounds, bounds: ReturnType<typeof floorBounds>): boolean {
  return (
    box.left < bounds.minX ||
    box.right > bounds.maxX ||
    box.front < bounds.minZ ||
    box.back > bounds.maxZ
  );
}

export function validateScenePlacement(
  layout: LayoutDocument,
  catalog: ItemTypeDef[],
): LayoutProblem[] {
  if (!layout.room) return [];

  const typeByKey = new Map(catalog.map((type) => [type.typeKey, type]));
  const byId = new Map(layout.items.map((item) => [item.id, item]));
  const problems: LayoutProblem[] = [];
  const seen = new Set<string>();
  const addProblem = (item: Item, problem: string) => {
    const key = `${item.id}:${problem}`;
    if (seen.has(key)) return;
    seen.add(key);
    problems.push({ itemId: item.id, itemName: item.name, issue: problem });
  };
  const bounds = floorBounds(layout.room);
  const groups = new Map<string, Item[]>();
  const wallMountedRoots = new Set<string>();
  const invalidHierarchyItems = new Set<string>();

  for (const item of layout.items) {
    const { root, problem } = rootOf(item, byId);
    if (problem) {
      addProblem(item, problem);
      invalidHierarchyItems.add(item.id);
      continue;
    }
    const members = groups.get(root.id) ?? [];
    members.push(item);
    groups.set(root.id, members);
    if (typeByKey.get(root.typeKey)?.wallMounted) wallMountedRoots.add(root.id);

    const type = typeByKey.get(item.typeKey);
    const placed = type?.wallMounted
      ? snapWallMountedItem(item, layout.room, true, byId)
      : item;
    const position = worldPosition(placed, byId);
    const box = boundsFor(item, position.x, position.z, position.rotation);
    if (isOutside(box, bounds)) addProblem(item, 'Item is outside the floor bounds.');
  }

  const footprints = new Map<string, ItemFootprint[]>();
  for (const [rootId, members] of groups) {
    footprints.set(
      rootId,
      members
        .filter(
          (item) =>
            !invalidHierarchyItems.has(item.id) &&
            !typeByKey.get(item.typeKey)?.wallMounted,
        )
        .map((item) => {
          const position = worldPosition(item, byId);
          return {
            item,
            bounds: boundsFor(item, position.x, position.z, position.rotation),
          };
        }),
    );
  }

  const rootIds = [...groups.keys()];
  for (let first = 0; first < rootIds.length; first += 1) {
    const firstRootId = rootIds[first]!;
    if (wallMountedRoots.has(firstRootId)) continue;
    for (let second = first + 1; second < rootIds.length; second += 1) {
      const secondRootId = rootIds[second]!;
      if (wallMountedRoots.has(secondRootId)) continue;
      const firstRoot = byId.get(firstRootId)!;
      const secondRoot = byId.get(secondRootId)!;
      const collision = footprints.get(firstRootId)!.some((firstFootprint) =>
        footprints.get(secondRootId)!.some((secondFootprint) =>
          overlaps(firstFootprint.bounds, secondFootprint.bounds),
        ),
      );
      if (collision) {
        addProblem(firstRoot, `Overlaps ${secondRoot.name}.`);
        addProblem(secondRoot, `Overlaps ${firstRoot.name}.`);
      }
    }
  }

  return problems;
}
