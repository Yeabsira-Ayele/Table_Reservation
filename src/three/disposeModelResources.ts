import * as THREE from 'three';

export function disposeModelResources(root: THREE.Object3D): void {
  const resources = new Set<{ dispose: () => void }>();
  root.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      resources.add(object.geometry);
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      materials.forEach((material) => resources.add(material));
    }

    const modelResources: unknown = object.userData.modelResources;
    if (Array.isArray(modelResources)) {
      modelResources.forEach((resource: unknown) => {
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
