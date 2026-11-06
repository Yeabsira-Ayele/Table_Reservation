import * as THREE from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  buildOriginalBistroChair,
  buildOriginalBistroTable,
  createBistroSetMaterials,
} from '../../components/BistroSet';
import {
  buildOriginalDiningChair,
  buildOriginalDiningTable,
  createDiningSetMaterials,
} from '../../components/DiningSet';
import { buildOriginalBarStool, createBarStoolMaterials } from '../../components/BarStools';
import { buildOriginalBoothSofa } from '../../components/BoothSofa';
import {
  buildOriginalOakBistroChair,
  buildOriginalOakBistroTable,
  createOakBistroMaterials,
} from '../../components/OakBistro';
import { buildOriginalOakTable } from '../../components/OakTable';
import { buildOriginalGlassPartition, NATIVE_SIZE as GLASS_PARTITION_NATIVE } from '../../components/GlassPartition';
import { buildOriginalSlattedDivider, NATIVE_SIZE as SLATTED_DIVIDER_NATIVE } from '../../components/SlattedDivider';
import {
  buildOriginalCurvedBooth,
  buildOriginalCurvedBoothTable,
  CURVED_BOOTH_NATIVE_SIZE,
  CURVED_BOOTH_TABLE_NATIVE_SIZE,
} from '../../components/CurvedBooth';
import { buildDetailedComponent } from '../../componentRegistry';

const canvasContext = new Proxy({}, {
  get: (_target, property) => {
    if (property === 'createRadialGradient' || property === 'createLinearGradient') {
      return () => ({ addColorStop: () => {} });
    }
    if (property === 'createImageData') {
      return (width: number, height: number) => ({ data: new Uint8ClampedArray(width * height * 4) });
    }
    return () => {};
  },
});

function installCanvasStub() {
  let created = 0;
  vi.stubGlobal('document', {
    createElement: () => {
      created += 1;
      return {
        width: 0,
        height: 0,
        getContext: () => canvasContext,
      };
    },
  });
  return () => created;
}

function modelSize(model: THREE.Group) {
  model.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(model);
  return {
    width: bounds.max.x - bounds.min.x,
    depth: bounds.max.z - bounds.min.z,
    height: bounds.max.y - bounds.min.y,
    minY: bounds.min.y,
  };
}

function assertSize(
  model: THREE.Group,
  size: { width: number; depth: number; height: number },
  preserveAspectRatio = false,
  nativeSize = size,
) {
  const actual = modelSize(model);
  const ratio = size.width / nativeSize.width;
  expect(actual.width).toBeCloseTo(size.width, 2);
  expect(actual.height).toBeCloseTo(preserveAspectRatio ? nativeSize.height * ratio : size.height, 2);
  expect(actual.depth).toBeCloseTo(preserveAspectRatio ? nativeSize.depth * ratio : size.depth, 2);
  expect(actual.minY).toBeCloseTo(0, 2);
}

function visualStructure(model: THREE.Group) {
  const meshes: Array<{
    geometry: string;
    vertices: number;
    indices: number;
    materials: Array<{
      type: string;
      color: number | null;
      roughness: number | null;
      metalness: number | null;
      map: boolean;
      normalMap: boolean;
      bumpMap: boolean;
      alphaMap: boolean;
    }>;
  }> = [];
  model.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    meshes.push({
      geometry: object.geometry.type,
      vertices: object.geometry.getAttribute('position')?.count ?? 0,
      indices: object.geometry.index?.count ?? 0,
      materials: materials.map((material) => {
        const standard = material as THREE.MeshStandardMaterial;
        return {
          type: material.type,
          color: standard.color?.getHex() ?? null,
          roughness: standard.roughness ?? null,
          metalness: standard.metalness ?? null,
          map: Boolean(standard.map),
          normalMap: Boolean(standard.normalMap),
          bumpMap: Boolean(standard.bumpMap),
          alphaMap: Boolean(standard.alphaMap),
        };
      }),
    });
  });
  return meshes;
}

afterEach(() => vi.unstubAllGlobals());

describe('converted furniture library', () => {
  it('imports all models without accessing document', async () => {
    vi.stubGlobal('document', undefined);
    const modules = await Promise.all([
      import('./bistroSet'),
      import('./oakBistro'),
      import('./diningSet'),
      import('./oakTable'),
      import('./boothSofa'),
      import('./curvedBooth'),
      import('./pumpkinChair'),
      import('./barStool'),
    ]);
    expect(modules).toHaveLength(8);
  });

  it('builds cached models at native and catalog min/max sizes', async () => {
    const canvasBuildCount = installCanvasStub();
    const modules = {
      bistroSet: await import('./bistroSet'),
      oakBistro: await import('./oakBistro'),
      diningSet: await import('./diningSet'),
      oakTable: await import('./oakTable'),
      boothSofa: await import('./boothSofa'),
      curvedBooth: await import('./curvedBooth'),
      pumpkinChair: await import('./pumpkinChair'),
      barStool: await import('./barStool'),
    };
    const cases = [
      { key: 'bistroSet', module: modules.bistroSet, native: modules.bistroSet.NATIVE, min: [0.5, 0.5, 0.35], max: [5, 5, 2], preserveAspectRatio: true },
      { key: 'oakBistro', module: modules.oakBistro, native: modules.oakBistro.NATIVE, min: [0.5, 0.5, 0.35], max: [5, 5, 2], preserveAspectRatio: true },
      { key: 'diningSet', module: modules.diningSet, native: modules.diningSet.NATIVE, min: [0.5, 0.5, 0.35], max: [5, 5, 2], preserveAspectRatio: true },
      { key: 'oakTable', module: modules.oakTable, native: modules.oakTable.NATIVE, min: [0.5, 0.5, 0.35], max: [5, 5, 2], preserveAspectRatio: true },
      { key: 'boothSofa', module: modules.boothSofa, native: modules.boothSofa.NATIVE, min: [0.5, 0.5, 0.35], max: [5, 5, 2], preserveAspectRatio: true },
      { key: 'curvedBooth', module: modules.curvedBooth, native: modules.curvedBooth.NATIVE, min: [0.5, 0.5, 0.35], max: [5, 5, 2], preserveAspectRatio: true },
      { key: 'pumpkinChair', module: modules.pumpkinChair, native: modules.pumpkinChair.NATIVE, min: [0.1, 0.05, 0.1], max: [20, 10, 10], preserveAspectRatio: false },
      { key: 'barStool', module: modules.barStool, native: modules.barStool.NATIVE, min: [0.25, 0.25, 0.4], max: [1, 1, 1.5], preserveAspectRatio: true },
      { key: 'glassPartition', module: await import('./glassPartition'), native: (await import('./glassPartition')).NATIVE, min: [0.5, 0.5, 0.35], max: [5, 5, 2], preserveAspectRatio: true },
      { key: 'slattedDivider', module: await import('./slattedDivider'), native: (await import('./slattedDivider')).NATIVE, min: [0.5, 0.5, 0.35], max: [5, 5, 2], preserveAspectRatio: true },
    ] as const;
    const firstBuildTimes: Record<string, number> = {};

    for (const entry of cases) {
      const buildStart = performance.now();
      const nativeSpec = { ...entry.native, paint: null, variant: 'unknown-variant' };
      const nativeModel = entry.module.build(nativeSpec);
      const referenceSize = modelSize(nativeModel);
      assertSize(nativeModel, entry.native, entry.preserveAspectRatio, referenceSize);
      firstBuildTimes[entry.key] = performance.now() - buildStart;

      const minSpec = { width: entry.min[0], depth: entry.min[1], height: entry.min[2], paint: null };
      const maxSpec = { width: entry.max[0], depth: entry.max[1], height: entry.max[2], paint: null };
      assertSize(entry.module.build(minSpec), minSpec, entry.preserveAspectRatio, referenceSize);
      assertSize(entry.module.build(maxSpec), maxSpec, entry.preserveAspectRatio, referenceSize);
      assertSize(entry.module.build({ ...nativeSpec }), entry.native, entry.preserveAspectRatio, referenceSize);
      assertSize(entry.module.build({ ...minSpec }), minSpec, entry.preserveAspectRatio, referenceSize);
      assertSize(entry.module.build({ ...maxSpec }), maxSpec, entry.preserveAspectRatio, referenceSize);

      if ('buildTable' in entry.module) {
        const tableSpec = 'TABLE_NATIVE' in entry.module ? entry.module.TABLE_NATIVE : entry.native;
        const tableModel = entry.module.buildTable({ ...tableSpec, paint: null });
        assertSize(
          tableModel,
          tableSpec,
          entry.preserveAspectRatio,
          modelSize(tableModel),
        );
      }
      if ('buildChair' in entry.module) {
        const chairSpec = {
          width: 0.46,
          depth: 0.44,
          height: 0.74,
          paint: '#8b7664',
        };
        const chair = entry.module.buildChair(chairSpec);
        if (entry.preserveAspectRatio) {
          expect(chair.scale.x).toBeCloseTo(chair.scale.y);
          expect(chair.scale.y).toBeCloseTo(chair.scale.z);
        } else {
          assertSize(chair, chairSpec);
        }
      }
    }

    assertSize(modules.curvedBooth.buildTable({ ...modules.curvedBooth.TABLE_NATIVE, paint: null }), modules.curvedBooth.TABLE_NATIVE);
    assertSize(modules.pumpkinChair.buildOttoman({ width: 0.6, depth: 0.6, height: 0.4, paint: null }), {
      width: 0.6,
      depth: 0.6,
      height: 0.4,
    });

    const firstPassTextureCount = canvasBuildCount();
    for (const entry of cases) {
      assertSize(
        entry.module.build({ ...entry.native, paint: null }),
        entry.native,
        entry.preserveAspectRatio,
        modelSize(entry.module.build({ ...entry.native, paint: null })),
      );
    }
    expect(canvasBuildCount()).toBe(firstPassTextureCount);
    console.info('Converted library first-build times (ms):', firstBuildTimes);
  });

  it('uses the original detailed source geometry and material maps in the catalog builders', () => {
    installCanvasStub();
    const bistroMaterials = createBistroSetMaterials();
    const oakBistroMaterials = createOakBistroMaterials();
    const diningMaterials = createDiningSetMaterials();
    const barStoolMaterials = createBarStoolMaterials();
    const comparisons: Array<[string, THREE.Group, THREE.Group]> = [
      ['booth-sofa', buildOriginalBoothSofa(), buildDetailedComponent('booth-sofa', { width: 1.4, depth: 0.68, height: 1, paint: null })!],
      ['oak-table', buildOriginalOakTable(), buildDetailedComponent('oak-table', { width: 1.2, depth: 0.78, height: 0.776, paint: null })!],
      ['bistro-table', buildOriginalBistroTable(bistroMaterials.ebony), buildDetailedComponent('bistro-set-table', { width: 0.964, depth: 0.964, height: 0.74, paint: null })!],
      ['bistro-chair', buildOriginalBistroChair(bistroMaterials.ebony, bistroMaterials.leather, bistroMaterials.foot), buildDetailedComponent('bistro-set-chair', { width: 0.576, depth: 0.788, height: 0.8, paint: null })!],
      ['oak-bistro-table', buildOriginalOakBistroTable(oakBistroMaterials), buildDetailedComponent('oak-bistro-table', { width: 0.764, depth: 0.764, height: 0.742, paint: null })!],
      ['oak-bistro-chair', buildOriginalOakBistroChair(oakBistroMaterials), buildDetailedComponent('oak-bistro-chair', { width: 0.54, depth: 0.6, height: 0.78, paint: null })!],
      ['dining-table', buildOriginalDiningTable(diningMaterials), buildDetailedComponent('dining-set-table', { width: 1.34, depth: 1.34, height: 0.752, paint: null })!],
      ['dining-chair', buildOriginalDiningChair(diningMaterials), buildDetailedComponent('dining-set-chair', { width: 0.46, depth: 0.44, height: 0.74, paint: null })!],
      ['bar-stool', buildOriginalBarStool(barStoolMaterials.terracotta), buildDetailedComponent('bar-stool', { width: 0.46, depth: 0.5, height: 0.965, paint: null })!],
      ['glass-partition', buildOriginalGlassPartition(), buildDetailedComponent('glass-partition', { ...GLASS_PARTITION_NATIVE, paint: null })!],
      ['slatted-divider', buildOriginalSlattedDivider(), buildDetailedComponent('slatted-divider', { ...SLATTED_DIVIDER_NATIVE, paint: null })!],
      ['curved-booth', buildOriginalCurvedBooth(), buildDetailedComponent('curved-booth', { ...CURVED_BOOTH_NATIVE_SIZE, paint: null })!],
      ['curved-booth-table', buildOriginalCurvedBoothTable(), buildDetailedComponent('curved-booth-table', { ...CURVED_BOOTH_TABLE_NATIVE_SIZE, paint: null })!],
    ];

    for (const [component, original, integrated] of comparisons) {
      expect(visualStructure(integrated), component).toEqual(visualStructure(original));
    }

    const original = comparisons[0][1];
    const first = comparisons[0][2];
    const second = buildDetailedComponent('booth-sofa', { width: 1.4, depth: 0.68, height: 1, paint: null })!;
    const firstMeshes: THREE.Mesh[] = [];
    const secondMeshes: THREE.Mesh[] = [];
    first.traverse((object) => { if (object instanceof THREE.Mesh) firstMeshes.push(object); });
    second.traverse((object) => { if (object instanceof THREE.Mesh) secondMeshes.push(object); });
    expect(firstMeshes).toHaveLength(secondMeshes.length);
    firstMeshes.forEach((mesh, index) => {
      expect(mesh.geometry).not.toBe(secondMeshes[index].geometry);
      expect((mesh.material as THREE.MeshStandardMaterial).map).toBe((secondMeshes[index].material as THREE.MeshStandardMaterial).map);
    });
    expect(visualStructure(original)).toEqual(visualStructure(first));
  });
});
