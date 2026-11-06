import * as THREE from 'three';
import { BOOKABLE_CATEGORIES, type Catalog, type Item, type LayoutDocument, type Room } from '@/types/table';
import type { UnitState } from './models/buildCatalogModel';
import { buildCatalogModel } from './models';
import { buildRoom } from './UnifiedRoom';
import { snapWallMountedItem } from '@/lib/threeLib/room';

export interface UnifiedLayoutOptions {
  interactiveIds?: ReadonlySet<string>;
  selectedIds?: ReadonlySet<string>;
  stateFor?: (item: Item) => UnitState;
  renderer?: THREE.WebGLRenderer;
}

export function buildUnifiedLayout(
  layout: LayoutDocument & { room: Room },
  catalog: Catalog,
  options: UnifiedLayoutOptions = {},
): THREE.Group {
  const root = new THREE.Group();
  root.name = 'published-layout';
  root.add(buildRoom(layout.room, options.renderer));

  const sourceById = new Map(layout.items.map((item) => [item.id, item]));
  for (const item of layout.items) {
    if (item.parentId && !sourceById.has(item.parentId)) {
      throw new Error(`Item "${item.name}" refers to missing parent "${item.parentId}".`);
    }
  }
  const visiting = new Set<string>();
  const visited = new Set<string>();
  const validateParentChain = (item: Item) => {
    if (visited.has(item.id)) return;
    if (visiting.has(item.id)) throw new Error(`The item hierarchy contains a cycle at "${item.name}".`);
    visiting.add(item.id);
    if (item.parentId) validateParentChain(sourceById.get(item.parentId)!);
    visiting.delete(item.id);
    visited.add(item.id);
  };
  for (const item of layout.items) validateParentChain(item);

  const items = layout.items.map((item) => {
    const definition = catalog.find((type) => type.typeKey === item.typeKey);
    return definition?.wallMounted
      ? snapWallMountedItem(item, layout.room, true, sourceById)
      : item;
  });
  const itemsByParent = new Map<string | null, Item[]>();
  for (const item of items) {
    const siblings = itemsByParent.get(item.parentId) ?? [];
    siblings.push(item);
    itemsByParent.set(item.parentId, siblings);
  }
  const types = new Map(catalog.map((definition) => [definition.typeKey, definition]));

  const addItem = (item: Item, parent: THREE.Object3D) => {
    const definition = types.get(item.typeKey);
    if (!definition) throw new Error(`Missing catalog type "${item.typeKey}" for item "${item.name}".`);
    const group = new THREE.Group();
    group.name = item.name;
    group.position.set(item.posX, item.elevation, item.posZ);
    group.rotation.y = THREE.MathUtils.degToRad(item.rotation);
    group.userData.itemId = item.id;
    group.userData.interactive =
      BOOKABLE_CATEGORIES.some((category) => category === item.category) &&
      (options.interactiveIds?.has(item.id) ?? false);
    group.add(buildCatalogModel({
      item,
      definition,
      interactive: group.userData.interactive,
      state: options.stateFor?.(item),
      selected: options.selectedIds?.has(item.id) ?? false,
    }));
    parent.add(group);
    for (const child of itemsByParent.get(item.id) ?? []) addItem(child, group);
  };

  for (const item of itemsByParent.get(null) ?? []) addItem(item, root);
  return root;
}

export function findInteractiveItem(hit: THREE.Object3D): string | null {
  let current: THREE.Object3D | null = hit;
  while (current) {
    if (current.userData.interactive && typeof current.userData.itemId === 'string') {
      return current.userData.itemId;
    }
    current = current.parent;
  }
  return null;
}

export function findLayoutItem(hit: THREE.Object3D): string | null {
  let current: THREE.Object3D | null = hit;
  while (current) {
    if (typeof current.userData.itemId === 'string') return current.userData.itemId;
    current = current.parent;
  }
  return null;
}
