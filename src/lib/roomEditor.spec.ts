import { describe, expect, it } from 'vitest';
import type { Item, ItemTypeDef, Room } from '@/types/table';
import { waitressPatrolRouteAtZ } from './waiterProps';
import {
  addCatalogItem,
  commitHistory,
  deleteItemCascade,
  initialHistory,
  patchItem,
  publishPayload,
  redoHistory,
  undoHistory,
  validateRoomEditorDocument,
  type RoomEditorDocument,
} from './roomEditor';

const room: Room = {
  id: 'main',
  floorWidth: 10,
  floorDepth: 8,
  floorFinish: 'wood',
  wallHeight: 3,
  wallThickness: 0.2,
  wallFinish: null,
  wallsHidden: false,
  updatedAt: '',
};

const catalog: ItemTypeDef[] = [{
  typeKey: 'table-4',
  label: 'Table for 4',
  category: 'SEATING',
  defaultSize: { width: 1.5, depth: 0.9, height: 0.75 },
  minSize: { width: 0.5, depth: 0.5, height: 0.35 },
  maxSize: { width: 5, depth: 5, height: 2 },
  minChairs: 2,
  maxChairs: 4,
  defaultChairs: 2,
  modelBuilder: 'tableForFour',
}];

function item(overrides: Partial<Item> = {}): Item {
  return {
    id: 'table-1',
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
    createdAt: '',
    updatedAt: '',
    ...overrides,
  };
}

const document = (items: Item[], roomOverride = room): RoomEditorDocument => ({ room: roomOverride, items });

describe('room editor history and catalog bounds', () => {
  it('creates a repeating X patrol at the waitress current Z with no endpoint pauses', () => {
    expect(waitressPatrolRouteAtZ(-1.25)).toEqual([
      { x: 0.56, z: -1.25, pause: 0 },
      { x: 4, z: -1.25, pause: 0 },
    ]);
  });

  it('undoes and redoes deletion of an item and all descendants as one step', () => {
    const root = item({ id: 'root', name: 'Kitchen', category: 'DECOR' });
    const child = item({ id: 'child', name: 'Kitchen door', parentId: 'root', category: 'DECOR' });
    const grandchild = item({ id: 'grandchild', name: 'Door trim', parentId: 'child', category: 'DECOR' });
    const before = document([root, child, grandchild]);
    const history = commitHistory(initialHistory(before), deleteItemCascade(before, root.id));

    expect(history.present.items).toEqual([]);
    expect(undoHistory(history).present.items).toEqual(before.items);
    expect(redoHistory(undoHistory(history)).present.items).toEqual([]);
  });

  it('clamps chair count to catalog min/max', () => {
    const before = document([item()]);
    expect(patchItem(before, 'table-1', { chairCount: 99 }, catalog).items[0]?.chairCount).toBe(4);
    expect(patchItem(before, 'table-1', { chairCount: 0 }, catalog).items[0]?.chairCount).toBe(2);
  });

  it('preserves fractional X and Z positions for saved layouts', () => {
    const before = document([item()]);
    const moved = patchItem(before, 'table-1', {
      posX: 1.375,
      posZ: -2.625,
      width: 1.75,
      depth: 0.85,
      height: 0.7,
    }, catalog);

    expect(publishPayload(moved, 'version-1').items[0]).toMatchObject({
      posX: 1.375,
      posZ: -2.625,
      width: 1.75,
      depth: 0.85,
      height: 0.7,
    });
  });

  it('undoes and redoes add, move, resize and variant edits', () => {
    const tableType = {
      ...catalog[0]!,
      variants: [{ key: 'oak', label: 'Oak' }, { key: 'walnut', label: 'Walnut' }],
    };
    const empty = document([]);
    const added = addCatalogItem(empty, tableType, 'new-table');
    const afterAdd = commitHistory(initialHistory(empty), added);
    expect(undoHistory(afterAdd).present.items).toHaveLength(0);
    expect(redoHistory(afterAdd).present.items[0]?.id).toBe('new-table');

    const moved = patchItem(added, 'new-table', { posX: 2, width: 2, variant: 'walnut' }, [tableType]);
    const afterEdit = commitHistory(afterAdd, moved);
    expect(afterEdit.present.items[0]).toMatchObject({ posX: 2, width: 2, variant: 'walnut' });
    expect(undoHistory(afterEdit).present.items[0]).toMatchObject({ posX: 0, width: 1.5, variant: 'oak' });
    expect(redoHistory(undoHistory(afterEdit)).present.items[0]).toMatchObject({ posX: 2, width: 2, variant: 'walnut' });
  });

  it('stores the detailed component identifier in item props on catalog add', () => {
    const type = { ...catalog[0]!, componentId: 'oak-table' };
    const added = addCatalogItem(document([]), type, 'detailed-table');
    expect(added.items[0]?.props).toEqual({ componentId: 'oak-table' });
  });

  it('creates waitress items with their catalog dimensions and behavior defaults', () => {
    const waiterType: ItemTypeDef = {
      ...catalog[0]!,
      typeKey: 'waiter',
      label: 'Waitress',
      category: 'DECOR',
      defaultSize: { width: 0.5, depth: 0.5, height: 1.7 },
      defaultProps: { behavior: 'stand', speed: 0.9, wanderRadius: 3, route: [] },
    };
    const added = addCatalogItem(document([]), waiterType, 'waitress');

    expect(added.items[0]).toMatchObject({
      typeKey: 'waiter',
      category: 'DECOR',
      posX: 0,
      posZ: 0,
      elevation: 0,
      rotation: 0,
      status: 'AVAILABLE',
      width: 0.5,
      depth: 0.5,
      height: 1.7,
      props: { behavior: 'stand', speed: 0.9, wanderRadius: 3, route: [] },
    });
  });

  it('lists item problems caused by shrinking the floor', () => {
    const table = item({ posX: 4 });
    const problems = validateRoomEditorDocument(
      document([table], { ...room, floorWidth: 4 }),
      catalog,
    );
    expect(problems).toContainEqual(expect.objectContaining({
      itemId: table.id,
      issue: 'Item is outside the floor bounds.',
    }));
  });
});
