
// sofa-app/components/OakFloor.tsx
// Floor only, taken from BarStools.tsx: warm oak planks with grain, seams and end joints,
// lit by the same warm sun + soft room environment. Drag to orbit, scroll to zoom.
import * as THREE from "three";

const BG = "#cdbfa6"; // same background as BarStools; the far floor fades into it
const FLOOR_SIZE = 40; // metres
const TILE_M = 4; // metres covered by one texture tile (same plank size as BarStools)

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeFloorTexture() {
  const rand = mulberry32(21);
  const W = 1024,
    H = 1024;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  g.fillStyle = "#c79e6c";
  g.fillRect(0, 0, W, H);
  const plankW = 128;
  for (let x = 0; x < W; x += plankW) {
    const tone = 0.88 + rand() * 0.22;
    g.fillStyle = `rgba(${210 * tone},${160 * tone},${105 * tone},1)`;
    g.fillRect(x, 0, plankW, H);
    // grain
    for (let i = 0; i < 90; i++) {
      g.strokeStyle = `rgba(110,72,38,${0.05 + rand() * 0.1})`;
      g.lineWidth = 0.6 + rand() * 1.4;
      const gx = x + rand() * plankW;
      g.beginPath();
      g.moveTo(gx, 0);
      g.bezierCurveTo(gx + 4, H * 0.3, gx - 4, H * 0.6, gx + 2, H);
      g.stroke();
    }
    // plank seams
    g.fillStyle = "rgba(70,45,22,0.55)";
    g.fillRect(x, 0, 2, H);
    const joint = rand() * H;
    g.fillRect(x, joint, plankW, 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.repeat.set(FLOOR_SIZE / TILE_M, FLOOR_SIZE / TILE_M);
  return t;
}

export interface FloorMaterial {
  material: THREE.Material;
  /** Frees the textures and the material. */
  dispose: () => void;
}

/** Warm oak planks (from OakFloor.tsx), sized to cover a `width` x `depth` metre room. */
export function createOakFloor(width: number, depth: number, anisotropy = 8): FloorMaterial {
  const prev = THREE.ColorManagement.enabled;
  THREE.ColorManagement.enabled = true; // build colours the way the original component did
  const map = makeFloorTexture();
  map.anisotropy = anisotropy;
  map.repeat.set(width / TILE_M, depth / TILE_M);
  const material = new THREE.MeshStandardMaterial({ map, roughness: 0.55 });
  THREE.ColorManagement.enabled = prev;
  return { material, dispose: () => { map.dispose(); material.dispose(); } };
}
