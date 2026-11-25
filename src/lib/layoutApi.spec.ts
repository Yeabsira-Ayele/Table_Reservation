import { describe, expect, it } from 'vitest';
import {
  DEFAULT_ROOM,
  layoutDocumentsEqual,
  normalizeItem,
  normalizeRoom,
} from './layoutApi';

describe('normalizeItem', () => {
  const validItem = {
    id: 'item-valid',
    typeKey: 'table',
    category: 'SEATING',
    name: 'Valid table',
    parentId: null,
    posX: 1,
    posZ: 2,
    elevation: 0,
    rotation: 90,
    width: 1.2,
    depth: 0.8,
    height: 0.75,
    chairCount: 2,
  };

  it('normalizes every optional field when omitted', () => {
    const { chairCount: _, ...itemWithoutChairCount } = validItem;
    expect(_).toBe(2);
    const item = normalizeItem(itemWithoutChairCount);
    expect(item).toMatchObject({
      variant: null,
      color: null,
      shape: null,
      zoneId: null,
      chairCount: null,
      retiredAt: null,
      createdAt: '',
      updatedAt: '',
    });
    expect(item.props).toBeUndefined();
    expect(item).not.toHaveProperty('status');
  });

  it('normalizes every optional field when null', () => {
    const item = normalizeItem({
      ...validItem,
      variant: null,
      color: null,
      shape: null,
      zoneId: null,
      chairCount: null,
      props: null,
      status: null,
      retiredAt: null,
      createdAt: null,
      updatedAt: null,
    });

    expect(item).toMatchObject({
      variant: null,
      color: null,
      shape: null,
      zoneId: null,
      props: null,
      status: null,
      retiredAt: null,
      createdAt: '',
      updatedAt: '',
    });
  });

  it('rejects invalid chairCount types', () => {
    expect(() => normalizeItem({ ...validItem, chairCount: 'two' })).toThrow(
      'The scene response has an invalid item chairCount.',
    );
  });

  it('converts only numeric zone IDs to strings', () => {
    expect(normalizeItem({ ...validItem, zoneId: 42 }).zoneId).toBe('42');
    expect(() => normalizeItem({ ...validItem, color: 42 })).toThrow(/invalid color/);
    expect(() => normalizeItem({ ...validItem, variant: 42 })).toThrow(/invalid variant/);
    expect(() => normalizeItem({ ...validItem, shape: 42 })).toThrow(/invalid shape/);
  });

  it.each([
    ['color', { color: { bad: true } }],
    ['variant', { variant: false }],
    ['shape', { shape: { bad: true } }],
    ['zoneId', { zoneId: true }],
  ])('reports item context and bad value for invalid %s', (field, invalidField) => {
    expect(() => normalizeItem({ ...validItem, ...invalidField })).toThrow(
      new RegExp(`invalid ${field} for item "item-valid" \\("Valid table"\\): (?:\\{.*\\}|false|true)`),
    );
  });

  it('normalizes a full valid item', () => {
    expect(normalizeItem({
      ...validItem,
      variant: 'oak',
      color: '#663300',
      props: { finish: 'oak' },
      shape: 'rect',
      status: 'AVAILABLE',
      zoneId: 'zone-a',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-02T00:00:00.000Z',
    })).toMatchObject({
      ...validItem,
      variant: 'oak',
      color: '#663300',
      props: { finish: 'oak' },
      shape: 'rect',
      status: 'AVAILABLE',
      zoneId: 'zone-a',
      retiredAt: null,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-02T00:00:00.000Z',
    });
  });

  it('restores fractional positions and all three saved dimensions', () => {
    expect(normalizeItem({
      ...validItem,
      posX: 1.375,
      posZ: -2.625,
      width: 1.275,
      depth: 0.825,
      height: 0.735,
    })).toMatchObject({
      posX: 1.375,
      posZ: -2.625,
      width: 1.275,
      depth: 0.825,
      height: 0.735,
    });
  });

  it('accepts a live item when retiredAt is omitted from the response', () => {
    expect(
      normalizeItem({
        id: 'item-1',
        typeKey: 'table',
        category: 'SEATING',
        name: 'Table 1',
        parentId: null,
        posX: 0,
        posZ: 0,
        elevation: 0,
        rotation: 0,
        width: 1.2,
        depth: 0.8,
        height: 0.75,
        variant: null,
        color: null,
        props: null,
        chairCount: 2,
        shape: 'rect',
        status: 'AVAILABLE',
        zoneId: null,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      }),
    ).toMatchObject({ id: 'item-1', retiredAt: null });
  });

  it('accepts absent status for a non-bookable item', () => {
    const item = normalizeItem({
      id: 'item-2',
      typeKey: 'kitchen',
      category: 'DECOR',
      name: 'Kitchen',
      parentId: null,
      posX: 0,
      posZ: 0,
      elevation: 0,
      rotation: 0,
      width: 4,
      depth: 3,
      height: 2.8,
      color: null,
      props: null,
      chairCount: null,
      shape: null,
      zoneId: null,
    });
    expect(item).not.toHaveProperty('status');
  });

  it('normalizes missing and numeric zone IDs', () => {
    const item = {
      id: 'item-3',
      typeKey: 'table',
      category: 'SEATING',
      name: 'Table 3',
      parentId: null,
      posX: 0,
      posZ: 0,
      elevation: 0,
      rotation: 0,
      width: 1.2,
      depth: 0.8,
      height: 0.75,
      variant: null,
      color: null,
      props: null,
      chairCount: 2,
      shape: 'rect',
    };

    expect(normalizeItem(item).zoneId).toBeNull();
    expect(normalizeItem({ ...item, zoneId: 42 }).zoneId).toBe('42');
  });

  it('normalizes a missing shape to null', () => {
    const item = normalizeItem({
      id: 'item-5',
      typeKey: 'kitchen',
      category: 'DECOR',
      name: 'Kitchen',
      parentId: null,
      posX: 0,
      posZ: 0,
      elevation: 0,
      rotation: 0,
      width: 4,
      depth: 3,
      height: 2.8,
      variant: null,
      color: null,
      props: null,
      chairCount: null,
      zoneId: null,
    });

    expect(item.shape).toBeNull();
    expect(item.variant).toBeNull();
  });

  it('includes item context and the invalid zone ID in validation errors', () => {
    expect(() =>
      normalizeItem({
        id: 'item-4',
        typeKey: 'table',
        category: 'SEATING',
        name: 'Table 4',
        parentId: null,
        posX: 0,
        posZ: 0,
        elevation: 0,
        rotation: 0,
        width: 1.2,
        depth: 0.8,
        height: 0.75,
        variant: null,
        color: null,
        props: null,
        chairCount: 2,
        shape: 'rect',
        zoneId: true,
      }),
    ).toThrow('item "item-4" ("Table 4"): true');
  });
});

describe('layout room normalization', () => {
  it('provides an editable default room before the first publish', () => {
    expect(normalizeRoom(DEFAULT_ROOM)).toMatchObject({
      floorWidth: 20,
      floorDepth: 23,
      wallHeight: 3,
    });
  });

  describe('layout document equality', () => {
    it('keeps equivalent refreshes stable but detects published room changes', () => {
      const layout = { room: normalizeRoom(DEFAULT_ROOM), items: [] };
      const equivalent = { room: { ...layout.room }, items: [] };
      const changed = {
        room: { ...layout.room, floorWidth: layout.room.floorWidth + 1 },
        items: [],
      };

      expect(layoutDocumentsEqual(layout, equivalent)).toBe(true);
      expect(layoutDocumentsEqual(layout, changed)).toBe(false);
    });
  });
});
