import * as THREE from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { disposeModelResources } from './disposeModelResources';
import { buildOriginalVideoWall } from './models/library/videoWall';
import { buildOriginalOpenKitchen } from './models/library/openKitchen';
import { buildOriginalYarrowBouquet } from './models/library/yarrowBouquet';
import { buildOriginalFlowerVase } from './models/library/flowerVase';
import { buildOriginalArecaPalm } from './models/library/arecaPalm';
import { buildOriginalBraidedFicus } from './models/library/braidedFicus';
import { buildOriginalLushFicus } from './models/library/lushFicus';
import { buildDetailedComponent, COMPONENT_IDS, preloadComponents } from './componentRegistry';

function installCanvasStub() {
  const context = new Proxy({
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
      getContext: () => context,
    }),
  });
}

const sourceModels = [
  ['video-wall', buildOriginalVideoWall, 15, [2.52, 2.24, 0.58]],
  ['open-kitchen', buildOriginalOpenKitchen, 100, [8.55, 3.6, 5.21]],
  ['yarrow-bouquet', buildOriginalYarrowBouquet, 20, [0.47, 0.47, 0.51]],
  ['flower-vase', buildOriginalFlowerVase, 100, [0.56, 0.52, 0.5]],
  ['areca-palm', buildOriginalArecaPalm, 15, [0.9, 0.74, 0.57]],
  ['braided-ficus', buildOriginalBraidedFicus, 15, [0.75, 0.96, 0.54]],
  ['lush-ficus', buildOriginalLushFicus, 5, [0.65, 0.92, 0.62]],
] as const;

afterEach(() => vi.unstubAllGlobals());

describe('remaining detailed restaurant components', () => {
  it('builds the original mesh structures and reports their native bounds', () => {
    installCanvasStub();

    for (const [componentId, factory, minimumMeshes, expectedSize] of sourceModels) {
      const model = factory();
      model.updateMatrixWorld(true);
      const bounds = new THREE.Box3().setFromObject(model);
      const size = bounds.getSize(new THREE.Vector3());
      let meshes = 0;
      let instances = 0;
      model.traverse((object) => {
        if (object instanceof THREE.Mesh) meshes += 1;
        if (object instanceof THREE.InstancedMesh) instances += object.count;
      });

      expect(COMPONENT_IDS).toContain(componentId);
      expect(meshes).toBeGreaterThanOrEqual(minimumMeshes);
      expect(size.x).toBeGreaterThan(0);
      expect(size.y).toBeGreaterThan(0);
      expect(size.z).toBeGreaterThan(0);
      expect(size.x).toBeCloseTo(expectedSize[0], 2);
      expect(size.y).toBeCloseTo(expectedSize[1], 2);
      expect(size.z).toBeCloseTo(expectedSize[2], 2);
      expect(model.userData.modelResources.length).toBeGreaterThan(0);
      console.info(`${componentId} native bounds`, size.toArray(), 'meshes', meshes, 'instances', instances);
      disposeModelResources(model);
    }
  });

  it('creates independent detailed instances at the requested layout dimensions', async () => {
    installCanvasStub();
    await preloadComponents(['areca-palm']);
    const spec = { width: 1.2, depth: 0.9, height: 0.8, paint: null };
    const first = buildDetailedComponent('areca-palm', spec)!;
    const second = buildDetailedComponent('areca-palm', spec)!;
    const firstMesh: THREE.Mesh = (() => {
      let result: THREE.Mesh | null = null;
      first.traverse((object) => {
        if (!result && object instanceof THREE.Mesh) result = object;
      });
      if (!result) throw new Error('Areca palm builder produced no meshes.');
      return result;
    })();
    let secondMesh: THREE.Mesh | null = null;
    second.traverse((object) => {
      if (!secondMesh && object instanceof THREE.Mesh) secondMesh = object;
    });

    const size = new THREE.Box3().setFromObject(first).getSize(new THREE.Vector3());
    expect(size.x).toBeCloseTo(spec.width);
    expect(size.y).toBeCloseTo(spec.height);
    expect(size.z).toBeCloseTo(spec.depth);
    expect(secondMesh).not.toBeNull();
    expect(firstMesh.geometry).not.toBe(secondMesh!.geometry);
    expect(firstMesh.material).not.toBe(secondMesh!.material);

    disposeModelResources(first);
    disposeModelResources(second);
  });
});
