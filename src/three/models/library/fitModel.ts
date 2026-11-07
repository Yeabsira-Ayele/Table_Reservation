import * as THREE from 'three';
import type { BuildSpec } from './spec';

export function fitModelToSpec(model: THREE.Group, spec: BuildSpec): THREE.Group {
  model.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(model);
  const size = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  const scale = new THREE.Vector3(
    spec.width / Math.max(size.x, 0.0001),
    spec.height / Math.max(size.y, 0.0001),
    spec.depth / Math.max(size.z, 0.0001),
  );
  model.scale.copy(scale);
  model.position.set(-center.x * scale.x, -bounds.min.y * scale.y, -center.z * scale.z);
  model.updateMatrixWorld(true);
  return model;
}
