import type * as THREE from 'three';

const cachedTextures = new WeakSet<THREE.Texture>();

export function registerCachedTexture<T extends THREE.Texture>(texture: T): T {
  cachedTextures.add(texture);
  return texture;
}

export function isCachedTexture(texture: THREE.Texture): boolean {
  return cachedTextures.has(texture);
}
