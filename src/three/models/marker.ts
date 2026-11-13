import * as THREE from 'three';
import type { UnitState } from './buildCatalogModel';
import { registerCachedTexture } from '../textureCache';

const stateStyle: Record<UnitState, { label: string; color: string }> = {
  available: { label: 'AVAILABLE', color: '#568b5d' },
  reserved: { label: 'RESERVED', color: '#b94742' },
  occupied: { label: 'OCCUPIED', color: '#34383a' },
  too_small: { label: 'TOO SMALL', color: '#777d80' },
  unavailable: { label: 'UNAVAILABLE', color: '#8b9091' },
  loading: { label: 'LOADING...', color: '#777d80' },
};

const textureCache = new Map<string, THREE.CanvasTexture>();

function markerTexture(state: UnitState, label: string): THREE.CanvasTexture {
  const key = `${state}:${label}`;
  let texture = textureCache.get(key);
  if (texture) return texture;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 80;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Unable to create the table status marker canvas.');
  const style = stateStyle[state];
  context.beginPath();
  context.roundRect(4, 4, 248, 72, 36);
  context.fillStyle = style.color;
  context.fill();
  context.lineWidth = 5;
  context.strokeStyle = '#ffffff';
  context.stroke();
  context.fillStyle = '#ffffff';
  context.font = 'bold 31px sans-serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(label, 128, 41, 224);
  texture = registerCachedTexture(new THREE.CanvasTexture(canvas));
  texture.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, texture);
  return texture;
}

export function createStateMarker(state: UnitState): THREE.Sprite {
  const { label } = stateStyle[state];
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map: markerTexture(state, label),
    depthTest: false,
    toneMapped: false,
    transparent: true,
  }));
  sprite.scale.set(1.35, 0.43, 1);
  sprite.renderOrder = 5;
  sprite.raycast = () => {};
  return sprite;
}
