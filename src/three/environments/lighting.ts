
import * as THREE from 'three';

export function buildLighting(root: THREE.Object3D) {
  // Ambient light provides soft illumination throughout the environment.
  const ambient = new THREE.AmbientLight(0xffffff, 0.35);
  root.add(ambient);

  // Directional light provides general illumination and shadows.
  const directional = new THREE.DirectionalLight(0xffffff, 1.0);
  directional.position.set(4, 8, 5);
  directional.castShadow = true;

  directional.shadow.mapSize.set(1024, 1024);
  directional.shadow.camera.near = 0.5;
  directional.shadow.camera.far = 30;

  root.add(directional);
}
