import * as THREE from 'three';
import { isCachedTexture } from './textureCache';

export function disposeModelResources(root: THREE.Object3D): void {
  const resources = new Set<{ dispose: () => void }>();
  root.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      if (object.geometry.userData.shared !== true) resources.add(object.geometry);
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      materials.forEach((material) => {
        if (material.userData.shared !== true) resources.add(material);
      });
    }

    const modelResources: unknown = object.userData.modelResources;
    if (Array.isArray(modelResources)) {
      modelResources.forEach((resource: unknown) => {
        if (resource instanceof THREE.Texture && isCachedTexture(resource)) return;
        if (
          resource &&
          typeof resource === 'object' &&
          'dispose' in resource &&
          typeof resource.dispose === 'function'
        ) {
          resources.add(resource as { dispose: () => void });
        }
      });
    }
  });
  resources.forEach((resource) => resource.dispose());
}
