import { ItemCategory, ItemStatus } from '@prisma/client';
import { describe, expect, it } from 'vitest';
import { generateCatalogChildren } from './item-catalog.js';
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
  });
});
