import { afterAll, beforeAll, bench, describe, vi } from 'vitest';
import type { Catalog, Item, ItemTypeDef, LayoutDocument, Room } from '@/types/table';
import { buildUnifiedLayout, updateUnifiedLayoutInteraction } from './UnifiedLayout';
import { disposeModelResources } from './disposeModelResources';
import { preloadLayoutComponents } from './componentRegistry';

const canvasContext = new Proxy({
  createRadialGradient: () => ({ addColorStop: () => {} }),
  createLinearGradient: () => ({ addColorStop: () => {} }),
  createImageData: (width: number, height: number) => ({
    data: new Uint8ClampedArray(width * height * 4),
  }),
}, {
  get(target, property) {
    return Reflect.get(target, property) ?? (() => {});
  },
});

vi.stubGlobal('document', {
  createElement: () => ({
    width: 0,
    height: 0,
    getContext: () => canvasContext,
  }),
});

const definition: ItemTypeDef = {
  typeKey: 'table-four',
  label: 'Table for four',
  category: 'SEATING',
  shape: 'rect',
  defaultSize: { width: 2.25, depth: 1.35, height: 1.4 },
  minSize: { width: 1, depth: 0.8, height: 0.8 },
  maxSize: { width: 3, depth: 2, height: 2 },
  modelBuilder: 'tableForFour',
  defaultChairs: 4,
  minChairs: 2,
  maxChairs: 8,
};
const catalog: Catalog = [definition];
const room: Room = {
  id: 'room',
  floorWidth: 24,
  floorDepth: 20,
  floorFinish: 'oak',
  wallHeight: 3.4,
  wallThickness: 0.24,
  wallFinish: '#e5ddd0',
  wallsHidden: false,
  updatedAt: '',
};
const items: Item[] = Array.from({ length: 12 }, (_, index) => ({
  id: `table-${index}`,
  typeKey: definition.typeKey,
  category: definition.category,
  name: `Table ${index}`,
  parentId: null,
  posX: (index % 4) * 4 - 6,
  posZ: Math.floor(index / 4) * 4 - 4,
  elevation: 0,
  rotation: 0,
  width: 2.25,
  depth: 1.35,
  height: 1.4,
  variant: null,
  color: null,
  props: null,
  chairCount: 4,
  shape: 'rect',
  zoneId: null,
  retiredAt: null,
  createdAt: '',
  updatedAt: '',
}));
const layout: LayoutDocument = { room, items };
const interactiveIds = new Set(items.map(({ id }) => id));

function buildScene(selectedIndex: number) {
  return buildUnifiedLayout({ ...layout, room }, catalog, {
    interactiveIds,
    selectedIds: new Set([items[selectedIndex]!.id]),
    stateFor: (item) => item.id === items[selectedIndex]!.id ? 'available' : 'reserved',
  });
}

describe('booking scene update CPU baseline (12 tables, Node without WebGL)', () => {
  let scene: ReturnType<typeof buildScene>;
  let selectedIndex = 0;

  beforeAll(async () => {
    await preloadLayoutComponents(layout, catalog);
    scene = buildScene(0);
  });

  bench('rebuild full Three.js scene for a selection change', () => {
    const scene = buildScene(0);
    disposeModelResources(scene);
  });

  bench('update availability labels and selection in the existing scene', () => {
    selectedIndex = selectedIndex === 0 ? 1 : 0;
    const selectedIds = new Set([items[selectedIndex]!.id]);
    updateUnifiedLayoutInteraction(
      scene,
      () => 'available',
      interactiveIds,
      selectedIds,
    );
  });

  afterAll(() => {
    if (scene) disposeModelResources(scene);
  });
});
