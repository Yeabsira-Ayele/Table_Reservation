import { describe, expect, it } from 'vitest';
import { DEFAULT_ROOM, normalizeItem, normalizeRoom } from './layoutApi';

describe('normalizeItem', () => {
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
      variant: null,
      color: null,
      props: null,
      chairCount: null,
      shape: null,
      zoneId: null,
    });
    expect(item).not.toHaveProperty('status');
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
});
