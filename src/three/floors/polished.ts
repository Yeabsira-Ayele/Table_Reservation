
// sofa-app/components/PolishedFloor.tsx
// Floor only: polished grey terrazzo / exposed-aggregate concrete.
//  - cool grey cement paste with soft cloudy patches
//  - thousands of smooth, rounded river-pebble flecks (charcoal, black, grey, white)
// - Glossy finish reflects the shared restaurant environment; room edges fade into the scene background.
import * as THREE from "three";
import { getRestaurantEnvironment } from "../lighting";
import { registerCachedTexture } from "../textureCache";

export const POLISHED_TILE_M = 1.2; // metres covered by one texture tile (smaller = finer pebbles)
let floorMaps: { map: THREE.CanvasTexture; rough: THREE.CanvasTexture } | null = null;

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// pebble colours sampled from the photo, with weights
const AGGREGATE: { c: string; w: number }[] = [
  { c: "#2a2d2f", w: 30 }, // charcoal
  { c: "#141516", w: 12 }, // near-black
  { c: "#5e6465", w: 16 }, // mid grey
  { c: "#a8abaa", w: 14 }, // light grey
  { c: "#d9dad6", w: 11 }, // white quartz
  { c: "#87909a", w: 7 }, // blue-grey
  { c: "#9b9585", w: 3 }, // pale beige
  { c: "#6e625a", w: 2 }, // brown-grey
];
const TOTAL_W = AGGREGATE.reduce((s, a) => s + a.w, 0);
function pickAggregate(r: number) {
  let t = r * TOTAL_W;
  for (const a of AGGREGATE) {
    if ((t -= a.w) <= 0) return a.c;
  }
  return AGGREGATE[0].c;
}

/** Seamless colour + roughness canvases drawn together so pebbles line up in both. */
function makeFloorMaps() {
  if (floorMaps) return floorMaps;

  const S = 2048;
  const col = document.createElement("canvas");
  const rgh = document.createElement("canvas");
  col.width = col.height = rgh.width = rgh.height = S;
  const g = col.getContext("2d")!;
  const r = rgh.getContext("2d")!;
  const rnd = rng(29);

  // cement paste: cool mid grey
  g.fillStyle = "#858886";
  g.fillRect(0, 0, S, S);
  r.fillStyle = "rgb(52,52,52)";
  r.fillRect(0, 0, S, S);

  const wrapped = (x: number, y: number, rad: number, fn: (ox: number, oy: number) => void) => {
    for (const ox of [-S, 0, S]) {
      for (const oy of [-S, 0, S]) {
        const px = x + ox;
        const py = y + oy;
        if (px < -rad || px > S + rad || py < -rad || py > S + rad) continue;
        fn(ox, oy);
      }
    }
  };

  // big soft cloudy patches (lighter and darker), tileable
  for (let i = 0; i < 90; i++) {
    const x = rnd() * S;
    const y = rnd() * S;
    const rad = 220 + rnd() * 520;
    const light = rnd() > 0.45;
    wrapped(x, y, rad, (ox, oy) => {
      const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rad);
      gr.addColorStop(0, light ? "rgba(190,194,192,0.16)" : "rgba(36,40,42,0.20)");
      gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr;
      g.fillRect(x + ox - rad, y + oy - rad, rad * 2, rad * 2);
      const gr2 = r.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rad);
      gr2.addColorStop(0, light ? "rgba(20,20,20,0.35)" : "rgba(150,150,150,0.35)");
      gr2.addColorStop(1, "rgba(0,0,0,0)");
      r.fillStyle = gr2;
      r.fillRect(x + ox - rad, y + oy - rad, rad * 2, rad * 2);
    });
  }

  // sand-sized speckle in the paste (light and dark 1-2px dots)
  for (let i = 0; i < 90000; i++) {
    const x = rnd() * S;
    const y = rnd() * S;
    const k = rnd();
    g.fillStyle = k > 0.62 ? "rgba(235,236,232,0.35)" : k > 0.3 ? "rgba(20,22,24,0.35)" : "rgba(150,154,152,0.30)";
    g.fillRect(x, y, 1 + (rnd() > 0.7 ? 1 : 0), 1 + (rnd() > 0.85 ? 1 : 0));
  }

  // pebbles: smooth rounded ovals, mostly tiny, some medium, a few large
  const PEBBLES = 36000;
  for (let i = 0; i < PEBBLES; i++) {
    const k = rnd();
    let rad: number;
    if (k > 0.985) rad = 8 + rnd() * 7; // large
    else if (k > 0.88) rad = 4 + rnd() * 4; // medium
    else rad = 1.2 + Math.pow(rnd(), 1.6) * 3.2; // small
    const x = rnd() * S;
    const y = rnd() * S;
    const rx = rad;
    const ry = rad * (0.55 + rnd() * 0.4);
    const rot = rnd() * Math.PI;
    const colr = pickAggregate(rnd());
    const alpha = 0.82 + rnd() * 0.18;
    wrapped(x, y, rad, (ox, oy) => {
      g.beginPath();
      if (rad < 1.8 && rnd() > 0.5) {
        // tiny angular chips
        const a = rnd() * Math.PI;
        g.moveTo(x + ox + Math.cos(a) * rx, y + oy + Math.sin(a) * rx);
        g.lineTo(x + ox + Math.cos(a + 2.1) * ry, y + oy + Math.sin(a + 2.1) * ry);
        g.lineTo(x + ox + Math.cos(a + 4.0) * rx, y + oy + Math.sin(a + 4.0) * rx);
        g.closePath();
      } else {
        g.ellipse(x + ox, y + oy, rx, ry, rot, 0, Math.PI * 2);
      }
      g.fillStyle = colr;
      g.globalAlpha = alpha;
      g.fill();
      g.globalAlpha = 1;
      // polished pebbles: faint lighter rim on the bigger ones
      if (rad > 4.5) {
        g.strokeStyle = "rgba(255,255,255,0.12)";
        g.lineWidth = 1;
        g.stroke();
      }
      // pebbles are polished as smooth as the paste (a little smoother)
      r.beginPath();
      r.ellipse(x + ox, y + oy, rx, ry, rot, 0, Math.PI * 2);
      r.fillStyle = "rgb(46,46,46)";
      r.fill();
    });
  }

  const map = registerCachedTexture(new THREE.CanvasTexture(col));
  map.colorSpace = THREE.SRGBColorSpace;
  const rough = registerCachedTexture(new THREE.CanvasTexture(rgh));
  for (const t of [map, rough]) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
  }
  floorMaps = { map, rough };
  return floorMaps;
}

export interface PolishedFloorMaterial {
  material: THREE.MeshPhysicalMaterial;
  dispose: () => void;
}

/**
 * Polished terrazzo. The renderer's cached RoomEnvironment supplies reflections when available.
 */
export function createPolishedFloor(
  renderer: THREE.WebGLRenderer | undefined,
  width: number,
  depth: number,
  anisotropy = 8,
): PolishedFloorMaterial {
  const prev = THREE.ColorManagement.enabled;
  try {
    THREE.ColorManagement.enabled = true;
    const { map, rough } = makeFloorMaps();
    map.anisotropy = rough.anisotropy = anisotropy;
    const envMap = renderer ? getRestaurantEnvironment(renderer) : undefined;
    const material = new THREE.MeshPhysicalMaterial({
      map,
      roughnessMap: rough,
      roughness: 1,
      metalness: 0,
      clearcoat: 0.5,
      clearcoatRoughness: 0.1,
      ...(envMap ? { envMap, envMapIntensity: 1.05 } : { envMapIntensity: 0 }),
    });
    return { material, dispose: () => material.dispose() };
  } finally {
    THREE.ColorManagement.enabled = prev;
  }
}
