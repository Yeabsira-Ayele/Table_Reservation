import * as THREE from 'three';
import { buildKitchenBar } from '../../components/kitchen/KitchenBar';
import { makeMats, type Ctx } from '../../components/kitchen/shared';

export function buildOriginalOpenKitchen(): THREE.Group {
  const scene = new THREE.Scene();
  const disposables: { dispose: () => void }[] = [];
  const keep: Ctx['keep'] = (resource) => {
    disposables.push(resource);
    return resource;
  };
  const ctx: Ctx = { scene, keep, disposables, mats: makeMats(keep) };
  const animation = buildKitchenBar(ctx);
  animation.update(0);

  const model = new THREE.Group();
  model.name = 'openKitchenBar';
  model.add(...scene.children);
  model.userData.modelResources = [...new Set(disposables)];
  return model;
}
