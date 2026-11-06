import * as THREE from 'three';
import { registerCachedTexture } from '../../textureCache';

export type WoodFinish = 'ebony' | 'oak' | 'walnut';
export type FabricFinish = 'leather' | 'suede' | 'boucle' | 'fabric' | 'cane';

const textureCache = new Map<string, THREE.CanvasTexture>();

function random(seed: number): () => number {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let value = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function texture(key: string): THREE.CanvasTexture {
  let cached = textureCache.get(key);
  if (cached) return cached;

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const context = canvas.getContext('2d');
  if (!context) throw new Error(`Unable to create the cached ${key} material texture.`);
  const rng = random(key.length * 313 + key.charCodeAt(0));
  const baseColors: Record<string, string> = {
    ebony: '#241d19',
    oak: '#b9834b',
    walnut: '#573928',
    leather: '#808080',
    suede: '#858585',
    boucle: '#888888',
    fabric: '#888888',
    cane: '#a8804b',
    marble: '#aaa9a4',
  };
  context.fillStyle = baseColors[key] ?? '#808080';
  context.fillRect(0, 0, size, size);

  if (key === 'marble') {
    for (let index = 0; index < 70; index += 1) {
      const startX = rng() * size;
      const startY = rng() * size;
      context.beginPath();
      context.moveTo(startX, startY);
      context.bezierCurveTo(startX + 80, startY - 100, startX - 40, startY + 120, startX + 130, startY + 190);
      context.strokeStyle = `rgba(65,64,61,${0.04 + rng() * 0.1})`;
      context.lineWidth = 1 + rng() * 3;
      context.stroke();
    }
  } else if (['ebony', 'oak', 'walnut'].includes(key)) {
    for (let index = 0; index < 1800; index += 1) {
      const x = rng() * size;
      const y = rng() * size;
      context.beginPath();
      context.moveTo(x, y);
      context.bezierCurveTo(x + 3, y + 40, x - 3, y + 90, x + 1, y + 160);
      context.strokeStyle = `rgba(42,27,17,${0.04 + rng() * 0.13})`;
      context.lineWidth = 0.5 + rng() * 1.5;
      context.stroke();
    }
  } else {
    context.lineCap = 'round';
    const count = key === 'boucle' ? 10000 : key === 'cane' ? 500 : 6000;
    for (let index = 0; index < count; index += 1) {
      const x = rng() * size;
      const y = rng() * size;
      if (key === 'cane') {
        context.strokeStyle = `rgba(86,50,24,${0.18 + rng() * 0.22})`;
        context.lineWidth = 2;
        context.beginPath();
        context.moveTo(x, y);
        context.lineTo(x + 12, y + 12);
      } else {
        const shade = 110 + rng() * 80;
        context.strokeStyle = `rgba(${shade},${shade},${shade},${0.25 + rng() * 0.3})`;
        context.lineWidth = 1 + rng() * 2;
        context.beginPath();
        context.arc(x, y, 0.8 + rng() * 2, rng() * 6, rng() * 6 + 2.5);
      }
      context.stroke();
    }
  }

  cached = registerCachedTexture(new THREE.CanvasTexture(canvas));
  cached.wrapS = cached.wrapT = THREE.RepeatWrapping;
  cached.colorSpace = THREE.SRGBColorSpace;
  cached.anisotropy = 8;
  textureCache.set(key, cached);
  return cached;
}

export function woodMaterial(
  finish: WoodFinish,
  paint: string | null = null,
): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    map: texture(finish),
    color: paint ?? '#ffffff',
    roughness: finish === 'ebony' ? 0.4 : 0.52,
    clearcoat: finish === 'oak' ? 0.2 : 0.08,
    clearcoatRoughness: 0.45,
  });
}

export function fabricMaterial(
  finish: FabricFinish,
  paint: string | null = null,
): THREE.MeshPhysicalMaterial {
  const map = texture(finish);
  return new THREE.MeshPhysicalMaterial({
    map,
    bumpMap: map,
    bumpScale: finish === 'boucle' ? 0.18 : 0.12,
    color: paint ?? (finish === 'leather' ? '#6e3b27' : finish === 'boucle' ? '#a84a34' : '#87938a'),
    roughness: finish === 'leather' ? 0.42 : 0.72,
    clearcoat: finish === 'leather' ? 0.2 : 0,
    sheen: finish === 'fabric' || finish === 'boucle' ? 0.8 : 0,
    side: THREE.DoubleSide,
  });
}

export function steelMaterial(color = '#17191b'): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, metalness: 0.62, roughness: 0.38 });
}

export function brassMaterial(color = '#ad8651'): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, metalness: 0.68, roughness: 0.3 });
}

export function marbleMaterial(): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    map: texture('marble'),
    roughness: 0.34,
    clearcoat: 0.25,
    side: THREE.DoubleSide,
  });
}
