import * as THREE from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Item, ItemTypeDef } from '@/types/table';
import { buildDetailedComponent, preloadLayoutComponents } from './componentRegistry';

const canvasContext = new Proxy({}, {
  get: (_target, property) => {
    if (property === 'createLinearGradient' || property === 'createRadialGradient') {
      return () => ({ addColorStop: () => {} });
    }
    return () => {};
  },
});

const definition: ItemTypeDef = {
  typeKey: 'table-4',
  label: 'Table for four',
  category: 'SEATING',
  defaultSize: { width: 1.2, depth: 0.78, height: 0.776 },
  minSize: { width: 0.6, depth: 0.5, height: 0.5 },
  maxSize: { width: 3, depth: 2, height: 2 },
  modelBuilder: 'tableForFour',
};

const item: Item = {
  id: 'table-1',
  typeKey: definition.typeKey,
  category: definition.category,
  name: 'Table',
  parentId: null,
  posX: 0,
  posZ: 0,
  elevation: 0,
  rotation: 0,
  width: 1.2,
  depth: 0.78,
  height: 0.776,
  variant: null,
  color: null,
  props: null,
  chairCount: 0,
  shape: 'rect',
  zoneId: null,
  retiredAt: null,
  createdAt: '',
  updatedAt: '',
};

describe('layout-specific detailed model loading', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('loads only model modules required by the published layout', async () => {
    vi.stubGlobal('document', {
      createElement: () => ({
        width: 0,
        height: 0,
        getContext: () => canvasContext,
      }),
    });

    const withChairs = { ...item, chairCount: 4 };
    await preloadLayoutComponents({ items: [withChairs, withChairs] }, [definition]);

    const table = buildDetailedComponent('oak-table', {
      width: item.width,
      depth: item.depth,
      height: item.height,
      paint: null,
    });
    expect(table).toBeInstanceOf(THREE.Group);
    expect(buildDetailedComponent('dining-set-chair', {
      width: 1.125,
      depth: 1.125,
      height: 1.875,
      paint: null,
    })).toBeInstanceOf(THREE.Group);
    expect(() => buildDetailedComponent('open-kitchen', {
      width: 1,
      depth: 1,
      height: 1,
      paint: null,
    })).toThrow('was not preloaded');
  });
});
