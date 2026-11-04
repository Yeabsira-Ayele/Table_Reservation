import * as THREE from 'three';

import type { Materials } from '../materials';

import { buildFloor } from './floor';
import { buildWalls } from './walls';
import { buildEntrance } from './entrance';
import { buildKitchen } from './kitchen';
import { buildToilet } from './toilet';
import { buildBar } from './bar';
import { buildFeatureWall } from './featureWall';
import { buildLighting } from './lighting';

/**
 * [SCENE] Builds one piece of the restaurant inside its own group so the admin can move, turn, resize or hide
 * it. The group sits at the middle of the piece (so turning pivots around it); the piece itself is built
 * exactly as before, just shifted back by the same amount, so nothing looks different until it is edited.
 * Legacy built-in environment ids; unified room geometry is derived from Room.
 */
function part(root: THREE.Object3D, id: string, build: (parent: THREE.Object3D) => void) {
  const outer = new THREE.Group();
  outer.name = `part:${id}`;
  outer.userData.part = id;
  outer.rotation.order = 'YXZ';
  const inner = new THREE.Group();
  outer.add(inner);
  root.add(outer);
  build(inner);

  const box = new THREE.Box3().setFromObject(inner);
  if (!box.isEmpty()) {
    const c = box.getCenter(new THREE.Vector3());
    outer.position.set(c.x, 0, c.z);
    inner.position.set(-c.x, 0, -c.z);
  }
}

export function buildEnvironment(
  root: THREE.Object3D,
  M: Materials,
) {
  buildLighting(root);
  buildFloor(root, M);
  part(root, 'walls', (p) => buildWalls(p, M));
  part(root, 'entrance', (p) => buildEntrance(p, M));
  part(root, 'kitchen', (p) => buildKitchen(p, M));
  part(root, 'toilet', (p) => buildToilet(p, M));
  part(root, 'bar', (p) => buildBar(p, M));
  part(root, 'featureWall', (p) => buildFeatureWall(p, M));
}
