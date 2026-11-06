import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { Room } from '@/types/table';
import { disposeCachedTextures } from './textureCache';

const environmentMaps = new WeakMap<THREE.WebGLRenderer, THREE.WebGLRenderTarget>();

export function getRestaurantEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  let target = environmentMaps.get(renderer);
  if (!target) {
    const generator = new THREE.PMREMGenerator(renderer);
    const roomEnvironment = new RoomEnvironment();
    target = generator.fromScene(roomEnvironment, 0.04);
    roomEnvironment.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      object.geometry.dispose();
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      materials.forEach((material) => material.dispose());
    });
    generator.dispose();
    environmentMaps.set(renderer, target);
  }
  return target.texture;
}

export function applyRestaurantLighting(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  room: Room,
): () => void {
  scene.background = new THREE.Color('#d7dbe0');
  scene.environment = getRestaurantEnvironment(renderer);
  scene.environmentIntensity = 0.65;

  const hemisphere = new THREE.HemisphereLight(0xffffff, 0xb8b8b0, 0.9);
  scene.add(hemisphere);
  const fill = new THREE.AmbientLight(0xffffff, 0.24);
  scene.add(fill);

  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(room.floorWidth * 0.45, room.wallHeight * 2.4, room.floorDepth * 0.55);
  key.target.position.set(0, 0, 0);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.near = 0.1;
  key.shadow.camera.far = Math.max(room.floorWidth, room.floorDepth, room.wallHeight) * 5;
  const shadowCamera = key.shadow.camera as THREE.OrthographicCamera;
  const margin = Math.max(room.wallHeight, 1);
  shadowCamera.left = -room.floorWidth / 2 - margin;
  shadowCamera.right = room.floorWidth / 2 + margin;
  shadowCamera.top = room.floorDepth / 2 + margin;
  shadowCamera.bottom = -room.floorDepth / 2 - margin;
  shadowCamera.updateProjectionMatrix();
  key.shadow.bias = -0.00015;
  key.shadow.normalBias = 0.025;
  scene.add(key, key.target);

  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  let cleaned = false;
  return () => {
    if (cleaned) return;
    cleaned = true;
    environmentMaps.get(renderer)?.dispose();
    environmentMaps.delete(renderer);
    scene.environment = null;
    disposeCachedTextures();
  };
}
