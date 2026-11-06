import type * as THREE from 'three';

const cachedTextures = new Set<THREE.Texture>();

export function registerCachedTexture<T extends THREE.Texture>(texture: T): T {
  cachedTextures.add(texture);
  return texture;
}

export function disposeCachedTextures(): void {
  for (const texture of cachedTextures) texture.dispose();
}
