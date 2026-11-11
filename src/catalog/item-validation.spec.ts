import { ItemCategory, ItemStatus } from '@prisma/client';
import { describe, expect, it } from 'vitest';
import { generateCatalogChildren } from './item-catalog.js';
import { ITEM_CATALOG } from './item-catalog.js';
import { validateCatalogItem, validateCatalogItems } from './item-validation.js';

const table = (overrides: Record<string, unknown> = {}) => ({
  id: 'item-table',
  typeKey: 'table-2',
  category: ItemCategory.SEATING,
  name: 'Table 1',
  parentId: null,
  posX: 0,
  posZ: 0,
  elevation: 0,
  rotation: 0,
  width: 0.9,
  depth: 0.9,
  height: 0.75,
  chairCount: 2,
  shape: 'rect',
  status: ItemStatus.AVAILABLE,
  ...overrides,
});

describe('catalog item validation', () => {
  it('publishes the detailed component identifier for catalog reconstruction', () => {
    const booth = ITEM_CATALOG.find((item) => item.typeKey === 'curved-booth');
    expect(booth).toMatchObject({
      modelBuilder: 'curvedBooth',
      componentId: 'curved-booth',
      defaultSize: { width: 5.88, depth: 1.46, height: 2.35 },
    });
    expect(validateCatalogItem({
      ...table(),
      typeKey: 'curved-booth',
      category: ItemCategory.SEATING,
      width: 5.88,
      depth: 1.46,
      height: 2.35,
      shape: 'round',
    })).toEqual([]);
  });

  it('publishes the remaining detailed models at their default dimensions', () => {
    const expected = [
      ['video-wall', 'videoWall', 'video-wall', { width: 2.52, depth: 0.58, height: 2.24 }],
      ['open-kitchen', 'openKitchen', 'open-kitchen', { width: 8.55, depth: 5.21, height: 3.6 }],
      ['yarrow-bouquet', 'yarrowBouquet', 'yarrow-bouquet', { width: 1.911, depth: 1.963, height: 1.911 }],
      ['flower-vase', 'flowerVase', 'flower-vase', { width: 2.028, depth: 1.95, height: 1.976 }],
      ['areca-palm', 'arecaPalm', 'areca-palm', { width: 2.47, depth: 2.041, height: 2.262 }],
      ['braided-ficus', 'braidedFicus', 'braided-ficus', { width: 2.275, depth: 2.002, height: 2.548 }],
      ['lush-ficus', 'lushFicus', 'lush-ficus', { width: 2.145, depth: 2.106, height: 2.496 }],
    ] as const;

    for (const [typeKey, modelBuilder, componentId, defaultSize] of expected) {
      expect(ITEM_CATALOG.find((item) => item.typeKey === typeKey)).toMatchObject({
        modelBuilder,
        componentId,
        defaultSize,
      });
    }
  });

  it('registers the waitress as decor with valid behavior properties', () => {
    const waiter = ITEM_CATALOG.find((item) => item.typeKey === 'waiter');
    expect(waiter).toMatchObject({
      label: 'Waitress',
      category: ItemCategory.DECOR,
      defaultSize: { width: 0.5, depth: 0.5, height: 1.7 },
      defaultProps: { behavior: 'stand', speed: 0.9, wanderRadius: 3, route: [] },
    });

    const { status: _status, ...baseItem } = table();
    const item = {
      ...baseItem,
      typeKey: 'waiter',
      category: ItemCategory.DECOR,
      name: 'Waitress',
      width: 0.5,
      depth: 0.5,
      height: 1.7,
      chairCount: null,
      shape: null,
      props: {
        behavior: 'patrol',
        speed: 0.9,
        wanderRadius: 3,
        route: [{ x: 1, z: -2, pause: 1 }],
      },
    };
    expect(validateCatalogItem(item)).toEqual([]);
    expect(validateCatalogItem({ ...item, props: { behavior: 'run' } })).toContain(
      'waiter.props.behavior must be stand, wander, or patrol',
    );
    expect(validateCatalogItem({ ...item, props: { speed: -1 } })).toContain(
      'waiter.props.speed must be a non-negative number',
    );
  });

  it('uses independent default scales for tables, chairs, sofas, and plants', () => {
    const expectedSizes = {
      'table-2': { width: 1.35, depth: 1.35, height: 1.40625 },
      'table-4': { width: 2.25, depth: 1.35, height: 1.40625 },
      'group-table': { width: 2.7, depth: 1.8, height: 1.40625 },
      'round-table': { width: 2.1, depth: 2.1, height: 1.40625 },
      'bistro-set': { width: 1.8, depth: 1.8, height: 1.40625 },
      'oak-bistro': { width: 1.8, depth: 1.8, height: 1.40625 },
      'dining-set': { width: 2.7, depth: 1.5, height: 1.40625 },
      'horn-chair-table': { width: 2.25, depth: 1.35, height: 1.40625 },
      sofa: { width: 4, depth: 1.8, height: 1.7 },
      'booth-sofa': { width: 4.4, depth: 2, height: 2.2 },
      'curved-booth': { width: 5.88, depth: 1.46, height: 2.35 },
      'decorative-table': { width: 2.25, depth: 1.35, height: 1.40625 },
      bar: { width: 4.5, depth: 1.2, height: 1.575 },
      'pumpkin-chair': { width: 2.25, depth: 2.25, height: 2.5 },
      'horn-chair': { width: 7, depth: 7, height: 5 },
      'bar-seat': { width: 1.125, depth: 1.125, height: 1.875 },
      plants: { width: 2.34, depth: 2.34, height: 3.25 },
      'yarrow-bouquet': { width: 1.911, depth: 1.963, height: 1.911 },
      'flower-vase': { width: 2.028, depth: 1.95, height: 1.976 },
      'areca-palm': { width: 2.47, depth: 2.041, height: 2.262 },
      'braided-ficus': { width: 2.275, depth: 2.002, height: 2.548 },
      'lush-ficus': { width: 2.145, depth: 2.106, height: 2.496 },
    } as const;

    for (const [typeKey, defaultSize] of Object.entries(expectedSizes)) {
      expect(ITEM_CATALOG.find((item) => item.typeKey === typeKey)).toMatchObject({
        defaultSize,
      });
    }
  });

  it('enforces catalog chair-count bounds', () => {
    expect(validateCatalogItem(table({ chairCount: 3 }))).toContain(
      'chairCount must be between 1 and 2 for table-2',
    );
  });

  it('enforces catalog size bounds', () => {
    expect(validateCatalogItem(table({ width: 6 }))).toContain(
      'width must be between 0.5 and 5 for table-2',
    );
  });

  it('requires typeKey and category to match', () => {
    expect(
      validateCatalogItem(table({ typeKey: 'bar', category: ItemCategory.SEATING })),
    ).toContain('category must be COMPOUND_SEATING for bar');
    expect(validateCatalogItem(table({ typeKey: 'not-in-catalog' }))).toContain(
      'Unknown item typeKey "not-in-catalog"',
    );
  });

  it('publishes the rectangular table as non-bookable decor', () => {
    const decorativeTable = ITEM_CATALOG.find((item) => item.typeKey === 'decorative-table');
    expect(decorativeTable).toMatchObject({
      label: 'Rectangular decorative table',
      category: ItemCategory.DECOR,
      shape: 'rect',
      modelBuilder: 'decorativeTable',
      componentId: 'oak-table',
      defaultSize: { width: 2.25, depth: 1.35, height: 1.40625 },
    });
    expect(validateCatalogItem({
      id: 'decorative-table',
      typeKey: 'decorative-table',
      category: ItemCategory.DECOR,
      name: 'Rectangular decorative table',
      parentId: null,
      posX: 0,
      posZ: 0,
      elevation: 0,
      rotation: 0,
      variant: null,
      color: null,
      props: null,
      chairCount: null,
      shape: 'rect',
      width: 2.25,
      depth: 1.35,
      height: 1.40625,
    })).toEqual([]);
  });

  it('rejects duplicate bookable names and status on decor', () => {
    expect(
      validateCatalogItems([
        table(),
        table({ id: 'item-table-2', name: ' table 1 ' }),
      ]),
    ).toContain('Item 2: bookable item name " table 1 " is not unique');
    expect(
      validateCatalogItem({
        ...table(),
        typeKey: 'plants',
        category: ItemCategory.DECOR,
      }),
    ).toContain('status can only be set for SEATING and SEAT items');
  });

  it('generates the configured number of child seats for a bar', () => {
    const parent = table({
      id: 'bar-id',
      typeKey: 'bar',
      category: ItemCategory.COMPOUND_SEATING,
      name: 'Main Bar',
      width: 3,
      depth: 0.8,
      height: 1.05,
      chairCount: 4,
      shape: 'rect',
    });
    let childId = 0;
    const children = generateCatalogChildren(parent, () => `seat-${++childId}`);
    expect(children).toHaveLength(4);
    expect(children.every((child) => child.typeKey === 'bar-seat')).toBe(true);
    expect(children.every((child) => child.category === ItemCategory.SEAT)).toBe(true);
    expect(children.every((child) => child.parentId === 'bar-id')).toBe(true);
    expect(children[1].posX - children[0].posX).toBeCloseTo(1.125);
  });
});
