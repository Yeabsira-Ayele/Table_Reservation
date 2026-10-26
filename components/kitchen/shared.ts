// components/kitchen/shared.ts
// Helpers, room dimensions and materials used by both House.ts and KitchenBar.ts
import * as THREE from "three";

/* ================================================================== */
/* types + constants                                                   */
/* ================================================================== */
export type Keep = <T extends { dispose: () => void }>(o: T) => T;

export interface Ctx {
  scene: THREE.Scene;
  keep: Keep;
  disposables: { dispose: () => void }[];
  mats: Mats;
}

/** room box: x = left/right, z = back/front */
export const ROOM = { X0: -6, X1: 6.5, Z0: -3.4, Z1: 6, H: 3.6 };
/** height of the bar top */
export const BAR_H = 1.05;

/* ================================================================== */
/* helpers                                                             */
/* ================================================================== */
export function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function canvasTex(
  w: number,
  h: number,
  draw: (g: CanvasRenderingContext2D) => void,
  repeat?: [number, number],
  srgb = true
) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (repeat) t.repeat.set(repeat[0], repeat[1]);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

const UP = new THREE.Vector3(0, 1, 0);
export function limb(a: THREE.Vector3, b: THREE.Vector3, r1: number, r2: number, mat: THREE.Material) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, a.distanceTo(b), 14, 1), mat);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize());
  m.castShadow = true;
  return m;
}

export function box(w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number, shadow = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = shadow;
  m.receiveShadow = true;
  return m;
}

export function cyl(rt: number, rb: number, h: number, mat: THREE.Material, x: number, y: number, z: number, seg = 24) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export const sgnPow = (v: number, e: number) => Math.sign(v) * Math.pow(Math.abs(v), e);

/** rounded rail swept along points */
export function sweepBand(pts: THREE.Vector3[], outs: THREE.Vector3[], w: number, h: number, tilt: number, mat: THREE.Material) {
  const N = pts.length - 1,
    M = 16;
  const pos: number[] = [],
    uv: number[] = [],
    idx: number[] = [];
  for (let i = 0; i <= N; i++) {
    const at = Math.abs((i / N) * 2 - 1);
    const cap = at > 0.95 ? Math.sqrt(Math.max(0, 1 - Math.pow((at - 0.95) / 0.05, 2))) : 1;
    for (let j = 0; j <= M; j++) {
      const al = (j / M) * Math.PI * 2;
      const u = (w / 2) * cap * sgnPow(Math.cos(al), 0.8);
      const v = (h / 2) * cap * sgnPow(Math.sin(al), 0.8);
      const ur = u * Math.cos(tilt) - v * Math.sin(tilt);
      const vy = u * Math.sin(tilt) + v * Math.cos(tilt);
      pos.push(pts[i].x + outs[i].x * ur, pts[i].y + vy, pts[i].z + outs[i].z * ur);
      uv.push(j / M, (i / N) * 2);
    }
  }
  for (let i = 0; i < N; i++)
    for (let j = 0; j < M; j++) {
      const a = i * (M + 1) + j,
        b = a + M + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  return m;
}

/* ================================================================== */
/* textures                                                            */
/* ================================================================== */
export const texWood = (base: string, dark: string, seed: number, rep: [number, number] = [1, 1]) =>
  canvasTex(
    256,
    512,
    (g) => {
      const r = rng(seed);
      g.fillStyle = base;
      g.fillRect(0, 0, 256, 512);
      for (let i = 0; i < 700; i++) {
        g.strokeStyle = r() > 0.4 ? `rgba(${dark},${0.05 + r() * 0.12})` : `rgba(255,220,170,${0.04 + r() * 0.07})`;
        g.lineWidth = 0.4 + r() * 1.3;
        const x = r() * 256;
        g.beginPath();
        g.moveTo(x, 0);
        g.bezierCurveTo(x + 3, 170, x - 3, 340, x + 1, 512);
        g.stroke();
      }
    },
    rep
  );

export function texCane(rx: number, ry: number) {
  const S = 128,
    cell = 16;
  const alpha = canvasTex(
    S,
    S,
    (g) => {
      g.fillStyle = "#fff";
      g.fillRect(0, 0, S, S);
      g.fillStyle = "#000";
      for (let i = 0; i < S / cell; i++)
        for (let j = 0; j < S / cell; j++) {
          g.beginPath();
          for (let k = 0; k < 8; k++) {
            const a = (Math.PI / 4) * k + Math.PI / 8;
            const x = i * cell + cell / 2 + Math.cos(a) * 5.6,
              y = j * cell + cell / 2 + Math.sin(a) * 5.6;
            if (k === 0) g.moveTo(x, y);
            else g.lineTo(x, y);
          }
          g.fill();
          g.fillRect(i * cell - 1.3, j * cell - 1.3, 2.6, 2.6);
        }
    },
    [rx, ry],
    false
  );
  const map = canvasTex(
    S,
    S,
    (g) => {
      g.fillStyle = "#d9a65a";
      g.fillRect(0, 0, S, S);
    },
    [rx, ry]
  );
  return { map, alpha };
}

/* ================================================================== */
/* materials (every material is registered with keep() for disposal)   */
/* ================================================================== */
export function makeMats(keep: Keep) {
  const std = (p: THREE.MeshStandardMaterialParameters) => keep(new THREE.MeshStandardMaterial(p));

  const creamTex = keep(
    canvasTex(8, 8, (g) => {
      g.fillStyle = "#e9e1d3";
      g.fillRect(0, 0, 8, 8);
    })
  );
  // polished terrazzo: warm beige base with mixed stone chips
  const floorTex = keep(
    canvasTex(
      512,
      512,
      (g) => {
        const r = rng(2);
        g.fillStyle = "#d3c8b6";
        g.fillRect(0, 0, 512, 512);
        const chips = ["#efe9dd", "#e4dccd", "#a9a39a", "#8d8a84", "#b39d82", "#9a7f63", "#6a655c", "#f6f2ea"];
        for (let i = 0; i < 2600; i++) {
          const x = r() * 512,
            y = r() * 512,
            s = 1.2 + Math.pow(r(), 2.4) * 8;
          g.fillStyle = chips[Math.floor(r() * chips.length)];
          g.globalAlpha = 0.55 + r() * 0.4;
          g.beginPath();
          g.ellipse(x, y, s, s * (0.5 + r() * 0.5), r() * Math.PI, 0, Math.PI * 2);
          g.fill();
          // wrap so the tile repeats seamlessly
          if (x < 10) { g.beginPath(); g.ellipse(x + 512, y, s, s * 0.7, 0, 0, Math.PI * 2); g.fill(); }
          if (y < 10) { g.beginPath(); g.ellipse(x, y + 512, s, s * 0.7, 0, 0, Math.PI * 2); g.fill(); }
        }
        g.globalAlpha = 1;
      },
      [6, 5]
    )
  );
  const stoneTex = keep(
    canvasTex(
      512,
      256,
      (g) => {
        const r = rng(6);
        g.fillStyle = "#1c1c1f";
        g.fillRect(0, 0, 512, 256);
        for (let i = 0; i < 4500; i++) {
          const v = 40 + r() * 90;
          g.fillStyle = `rgba(${v},${v},${v + 4},${0.15 + r() * 0.3})`;
          g.fillRect(r() * 512, r() * 256, 1 + r() * 2, 1 + r() * 2);
        }
      },
      [3, 1]
    )
  );
  const caneT = texCane(11, 1.5);
  keep(caneT.map);
  keep(caneT.alpha);

  return {
    // house
    wallMat: std({ map: creamTex, roughness: 0.95 }),
    ceilMat: std({ color: "#efe7d8", roughness: 0.95 }),
    floorMat: keep(
      new THREE.MeshPhysicalMaterial({ map: floorTex, roughness: 0.24, clearcoat: 0.55, clearcoatRoughness: 0.1, envMapIntensity: 1.3 })
    ),
    // woods / stone / metal
    stone: std({ map: stoneTex, roughness: 0.35, metalness: 0.1 }),
    oakBar: std({ map: keep(texWood("#b98150", "110,65,30", 3)), roughness: 0.55 }),
    oakDark: std({ map: keep(texWood("#a8703f", "90,50,20", 4, [2, 2])), roughness: 0.5 }),
    chairWood: std({ map: keep(texWood("#b9803f", "95,55,20", 8)), roughness: 0.45 }),
    steel: std({ color: "#b9bdc0", roughness: 0.32, metalness: 0.85 }),
    steelDark: std({ color: "#6b6f73", roughness: 0.4, metalness: 0.85 }),
    black: std({ color: "#161617", roughness: 0.5, metalness: 0.3 }),
    white: std({ color: "#f2efe8", roughness: 0.3 }),
    placemat: std({ color: "#26272a", roughness: 0.8 }),
    leaf: std({ color: "#4a7a3a", roughness: 0.8 }),
    green: std({ color: "#6f8a5e", roughness: 0.6 }),
    caneMat: std({ map: caneT.map, alphaMap: caneT.alpha, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.6 }),
    // glass
    glassMat: keep(
      new THREE.MeshPhysicalMaterial({ color: "#ffffff", transparent: true, opacity: 0.22, roughness: 0.05, envMapIntensity: 1.5, depthWrite: false })
    ),
    wineGlassMat: keep(
      new THREE.MeshPhysicalMaterial({
        color: "#ffffff",
        transmission: 1,
        thickness: 0.01,
        roughness: 0,
        ior: 1.5,
        clearcoat: 1,
        clearcoatRoughness: 0,
        envMapIntensity: 2.5,
        side: THREE.DoubleSide,
      })
    ),
    // emissive
    glowMat: keep(new THREE.MeshBasicMaterial({ color: "#ffd9a0", toneMapped: false })),
    ledMat: keep(new THREE.MeshBasicMaterial({ color: "#ffb867", toneMapped: false })),
  };
}

export type Mats = ReturnType<typeof makeMats>;