import * as THREE from 'three';
import type { Catalog, Item, LayoutResponse } from '@/types/table';
import type { UnitState } from './models/buildCatalogModel';
import { buildCatalogModel } from './models';
import { buildRoom } from './UnifiedRoom';
import { snapWallMountedItem } from '@/lib/threeLib/room';

export interface UnifiedLayoutOptions {
  interactiveIds?: ReadonlySet<string>;
  stateFor?: (item: Item) => UnitState;
}

export function buildUnifiedLayout(
  layout: LayoutResponse,
  catalog: Catalog,
  options: UnifiedLayoutOptions = {},
): THREE.Group {
  const root = new THREE.Group();
  root.name = 'published-layout';
  root.add(buildRoom(layout.room));

  const sourceById = new Map(layout.items.map((item) => [item.id, item]));
  for (const item of layout.items) {
    if (item.parent_id && !sourceById.has(item.parent_id)) {
      throw new Error(`Item "${item.name}" refers to missing parent "${item.parent_id}".`);
    }
  }
  const visiting = new Set<string>();
  const visited = new Set<string>();
  const validateParentChain = (item: Item) => {
    if (visited.has(item.id)) return;
    if (visiting.has(item.id)) throw new Error(`The item hierarchy contains a cycle at "${item.name}".`);
    visiting.add(item.id);
    if (item.parent_id) validateParentChain(sourceById.get(item.parent_id)!);
    visiting.delete(item.id);
    visited.add(item.id);
  };
  for (const item of layout.items) validateParentChain(item);

  const items = layout.items.map((item) => {
    const definition = catalog.types.find((type) => type.type_key === item.type_key);
    return definition?.wall_mounted
      ? snapWallMountedItem(item, layout.room, true, sourceById)
      : item;
  });
  const itemsByParent = new Map<string | null, Item[]>();
  for (const item of items) {
    const siblings = itemsByParent.get(item.parent_id) ?? [];
    siblings.push(item);
    itemsByParent.set(item.parent_id, siblings);
  }
  const types = new Map(catalog.types.map((definition) => [definition.type_key, definition]));

  const addItem = (item: Item, parent: THREE.Object3D) => {
    const definition = types.get(item.type_key);
    if (!definition) throw new Error(`Missing catalog type "${item.type_key}" for item "${item.name}".`);
    const group = new THREE.Group();
    group.name = item.name;
    group.position.set(item.pos_x, item.elevation, item.pos_z);
    group.rotation.y = THREE.MathUtils.degToRad(item.rotation);
    group.userData.itemId = item.id;
    group.userData.interactive = options.interactiveIds?.has(item.id) ?? false;
    group.add(buildCatalogModel({
      item,
      definition,
      interactive: group.userData.interactive,
      state: options.stateFor?.(item),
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
