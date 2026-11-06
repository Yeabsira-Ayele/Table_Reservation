"use client";

// sofa-app/components/CurvedBooth.tsx  (v2 - premium upholstery pass)
// Semicircular mint channel-tufted booth with oak end panels and tapered oak feet,
// plus a round oak table on a black pedestal. Same default export, scene setup and controls as before.
//
// What changed vs v1:
//  - Upholstery is now two smooth, high-resolution swept surfaces (seat + back) instead of 56 separate
//    bevelled blocks. Each channel is a continuous pillow with a soft crease, vertex normals are smooth.
//  - Baked ambient occlusion (vertex colours) in the creases, under the seat and where seat meets back.
//  - Woven fabric texture + bump, sheen; real oak grain with veneer edge; matte powder-coat metal.
//  - Table: bevelled round top, proportional lathe-turned pedestal with fillets.
//  - Lighting: environment + soft key + hemisphere fill + rim, 4K shadow map, soft contact-shadow decals.
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { registerCachedTexture } from "../textureCache";

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
/** smoothstep; works with a > b too (reversed ramp). */
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/* ------------------------------------------------------------------ textures */

/** Fine woven mint fabric: 2px twill, warp lines, per-pixel noise and loose fibres. Tileable. */
let cachedFabricTexture: THREE.CanvasTexture | null = null;
let cachedOakTexture: THREE.CanvasTexture | null = null;

function makeFabricTexture() {
  if (cachedFabricTexture) return cachedFabricTexture;
  const S = 512;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;
  const rnd = mulberry32(5);
  const img = g.createImageData(S, S);
  const base = [124, 186, 154];
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const twill = ((x >> 1) + (y >> 1)) & 1 ? 6 : -6;
      const warp = x % 4 < 2 ? 3 : -3;
      const v = twill + warp + (rnd() - 0.5) * 14;
      const i = (y * S + x) * 4;
      img.data[i] = Math.max(0, Math.min(255, base[0] + v));
      img.data[i + 1] = Math.max(0, Math.min(255, base[1] + v));
      img.data[i + 2] = Math.max(0, Math.min(255, base[2] + v));
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  g.lineCap = "round";
  for (let i = 0; i < 1400; i++) {
    const x = rnd() * S;
    const y = rnd() * S;
    const a = rnd() * Math.PI * 2;
    const l = 5 + rnd() * 9;
    g.strokeStyle = rnd() > 0.5 ? "rgba(255,255,255,0.07)" : "rgba(20,60,40,0.07)";
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    g.stroke();
  }
  const t = registerCachedTexture(new THREE.CanvasTexture(c));
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  cachedFabricTexture = t;
  return t;
}

/** Light oak: long grain, flame figures, pores. Grain runs along canvas X. */
function makeOakTexture() {
  if (cachedOakTexture) return cachedOakTexture;
  const rand = mulberry32(21);
  const W = 1024;
  const H = 512;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, "#d6a65c");
  grad.addColorStop(0.5, "#dcae64");
  grad.addColorStop(1, "#d3a257");
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 1100; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const len = 80 + rand() * 440;
    const r = rand();
    g.strokeStyle = r > 0.65 ? "rgba(252,224,168,0.26)" : r > 0.2 ? "rgba(140,92,42,0.17)" : "rgba(98,60,22,0.3)";
    g.lineWidth = 0.5 + rand() * 1.4;
    g.beginPath();
    g.moveTo(x, y);
    g.bezierCurveTo(x + len * 0.3, y + (rand() - 0.5) * 6, x + len * 0.7, y + (rand() - 0.5) * 6, x + len, y + (rand() - 0.5) * 3);
    g.stroke();
  }
  for (let k = 0; k < 14; k++) {
    const cx = rand() * W;
    const cy = rand() * H;
    const rx = 50 + rand() * 140;
    for (let n = 1; n <= 7; n++) {
      g.strokeStyle = `rgba(120,72,26,${0.2 - n * 0.022})`;
      g.lineWidth = 0.8 + rand();
      g.beginPath();
      g.ellipse(cx, cy, rx * (n / 7), 3 + n * 3, 0, 0, Math.PI * 2);
      g.stroke();
    }
  }
  for (let i = 0; i < 2200; i++) {
    g.fillStyle = "rgba(90,55,20,0.28)";
    g.fillRect(rand() * W, rand() * H, 2 + rand() * 5, 0.8);
  }
  const t = registerCachedTexture(new THREE.CanvasTexture(c));
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  cachedOakTexture = t;
  return t;
}

/** Soft floor decal: dark halo around the booth footprint and under the pedestal base. */
function makeContactTexture(A: number, tz: number) {
  const S = 1024;
  const s = 200; // px per metre
  const cx = S / 2;
  const cy = S / 2;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;
  const sector = (r0: number, r1: number) => {
    g.beginPath();
    const n = 48;
    for (let k = 0; k <= n; k++) {
      const a = -A + (2 * A * k) / n;
      const X = r1 * Math.sin(a);
      const Z = -r1 * Math.cos(a);
      if (k === 0) g.moveTo(cx + X * s, cy + Z * s);
      else g.lineTo(cx + X * s, cy + Z * s);
    }
    for (let k = n; k >= 0; k--) {
      const a = -A + (2 * A * k) / n;
      g.lineTo(cx + r0 * Math.sin(a) * s, cy - r0 * Math.cos(a) * s);
    }
    g.closePath();
  };
  g.lineJoin = "round";
  for (let k = 0; k < 30; k++) {
    sector(0.8, 1.49);
    g.strokeStyle = "rgba(0,0,0,0.016)";
    g.lineWidth = 2 + k * 2.6;
    g.stroke();
  }
  sector(0.8, 1.49);
  g.fillStyle = "rgba(0,0,0,0.3)";
  g.fill();
  const grd = g.createRadialGradient(cx, cy + tz * s, 0.26 * s, cx, cy + tz * s, 0.52 * s);
  grd.addColorStop(0, "rgba(0,0,0,0.38)");
  grd.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grd;
  g.beginPath();
  g.arc(cx, cy + tz * s, 0.52 * s, 0, Math.PI * 2);
  g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* ------------------------------------------------------------------ upholstery surfaces */

type ProfilePt = { r: number; y: number; nr: number; ny: number; s: number };

/** Closed rounded-rectangle cross-section in the (radius, height) plane, with outward normals. */
function roundedProfile(
  rMin: number,
  rMax: number,
  y0: number,
  y1: number,
  tf: number,
  tb: number,
  bb: number,
  bf: number
): ProfilePt[] {
  const raw: Omit<ProfilePt, "s">[] = [];
  const line = (r0: number, ya: number, r1: number, yb: number, n: number, nr: number, ny: number) => {
    for (let k = 0; k < n; k++) {
      const t = k / n;
      raw.push({ r: r0 + (r1 - r0) * t, y: ya + (yb - ya) * t, nr, ny });
    }
  };
  const arc = (cr: number, cy: number, rad: number, a0: number, a1: number, n: number) => {
    for (let k = 0; k < n; k++) {
      const a = a0 + ((a1 - a0) * k) / n;
      raw.push({ r: cr + rad * Math.cos(a), y: cy + rad * Math.sin(a), nr: Math.cos(a), ny: Math.sin(a) });
    }
  };
  line(rMin, y0 + bf, rMin, y1 - tf, 30, -1, 0); // front face (faces the table)
  arc(rMin + tf, y1 - tf, tf, Math.PI, Math.PI / 2, 10);
  line(rMin + tf, y1, rMax - tb, y1, 14, 0, 1); // top
  arc(rMax - tb, y1 - tb, tb, Math.PI / 2, 0, 10);
  line(rMax, y1 - tb, rMax, y0 + bb, 6, 1, 0); // back face
  arc(rMax - bb, y0 + bb, bb, 0, -Math.PI / 2, 4);
  line(rMax - bb, y0, rMin + bf, y0, 6, 0, -1); // underside
  arc(rMin + bf, y0 + bf, bf, -Math.PI / 2, -Math.PI, 4);
  let s = 0;
  return raw.map((p, i) => {
    if (i > 0) s += Math.hypot(p.r - raw[i - 1].r, p.y - raw[i - 1].y);
    return { ...p, s };
  });
}

/**
 * Sweep a profile around the booth axis from -A to +A (alpha = 0 is the back, booth opens toward +Z).
 * Faces facing the table (and the seat top) get continuous "pillow" channels with soft creases.
 * Baked AO goes into vertex colours.
 */
function sweepUpholstery(opts: {
  A: number;
  channels: number;
  seg: number;
  profile: ProfilePt[];
  depth: number;
  topWeight: number;
  yMin: number;
  rMid: number;
  ao: (r: number, y: number, nr: number, ny: number) => number;
}) {
  const { A, channels, seg, profile, depth, topWeight, yMin, rMid, ao } = opts;
  const NA = channels * seg;
  const NP = profile.length;
  const pos = new Float32Array((NA + 1) * NP * 3);
  const uv = new Float32Array((NA + 1) * NP * 2);
  const col = new Float32Array((NA + 1) * NP * 3);
  for (let i = 0; i <= NA; i++) {
    const alpha = -A + (2 * A * i) / NA;
    const t = (i / NA) * channels;
    const f = t - Math.floor(t);
    const puff = Math.pow(Math.max(0, Math.sin(Math.PI * f)), 0.55);
    const sa = Math.sin(alpha);
    const ca = Math.cos(alpha);
    for (let j = 0; j < NP; j++) {
      const p = profile[j];
      const w = clamp01(Math.max(0, -p.nr) + topWeight * Math.max(0, p.ny));
      const fade = 0.25 + 0.75 * smooth(yMin, yMin + 0.09, p.y);
      const d = depth * puff * w * fade;
      const r = p.r + p.nr * d;
      const y = p.y + p.ny * d;
      const k = i * NP + j;
      pos[k * 3] = r * sa;
      pos[k * 3 + 1] = y;
      pos[k * 3 + 2] = -r * ca;
      uv[k * 2] = alpha * rMid;
      uv[k * 2 + 1] = p.s;
      const groove = 1 - w * (1 - (0.56 + 0.44 * Math.pow(puff, 0.6)));
      const shade = groove * ao(p.r, p.y, p.nr, p.ny);
      col[k * 3] = col[k * 3 + 1] = col[k * 3 + 2] = shade;
    }
  }
  const idx = new Uint32Array(NA * NP * 6);
  let q = 0;
  for (let i = 0; i < NA; i++) {
    for (let j = 0; j < NP; j++) {
      const a = i * NP + j;
      const b = i * NP + ((j + 1) % NP);
      const c = (i + 1) * NP + j;
      const d = (i + 1) * NP + ((j + 1) % NP);
      idx[q++] = a;
      idx[q++] = c;
      idx[q++] = b;
      idx[q++] = b;
      idx[q++] = c;
      idx[q++] = d;
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  geo.setIndex(new THREE.BufferAttribute(idx, 1));
  geo.computeVertexNormals();
  return geo;
}

/** Polygon with rounded corners (quadratic fillets). */
function roundedPolyShape(pts: [number, number][], rad: number[]) {
  const sh = new THREE.Shape();
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const pr = pts[(i + n - 1) % n];
    const nx = pts[(i + 1) % n];
    const v1 = new THREE.Vector2(pr[0] - p[0], pr[1] - p[1]).normalize();
    const v2 = new THREE.Vector2(nx[0] - p[0], nx[1] - p[1]).normalize();
    const a = [p[0] + v1.x * rad[i], p[1] + v1.y * rad[i]];
    const b = [p[0] + v2.x * rad[i], p[1] + v2.y * rad[i]];
    if (i === 0) sh.moveTo(a[0], a[1]);
    else sh.lineTo(a[0], a[1]);
    sh.quadraticCurveTo(p[0], p[1], b[0], b[1]);
  }
  sh.closePath();
  return sh;
}

export const CURVED_BOOTH_NATIVE_SIZE = {
  width: 3.0205779475011556,
  depth: 1.5591383661350053,
  height: 1.180999994277954,
};
export const CURVED_BOOTH_TABLE_NATIVE_SIZE = { width: 1.04, depth: 1.04, height: 0.76 };

export function buildOriginalCurvedBooth(): THREE.Group {
  const group = new THREE.Group();
  const fabricTex = makeFabricTexture();
  fabricTex.repeat.set(7, 7);
  const mint = new THREE.MeshPhysicalMaterial({
    map: fabricTex,
    bumpMap: fabricTex,
    bumpScale: 0.9,
    vertexColors: true,
    color: "#ffffff",
    roughness: 0.74,
    sheen: 1,
    sheenColor: new THREE.Color("#bfe9d3"),
    sheenRoughness: 0.55,
    side: THREE.DoubleSide,
  });

  const oakTex = makeOakTexture();
  oakTex.repeat.set(1 / 1.1, 1 / 0.55);
  const oakFace = new THREE.MeshPhysicalMaterial({
    map: oakTex,
    bumpMap: oakTex,
    bumpScale: 0.5,
    roughness: 0.52,
    clearcoat: 0.12,
    clearcoatRoughness: 0.55,
  });
  const oakEdge = new THREE.MeshStandardMaterial({ color: "#e4b878", roughness: 0.55 });
  const oakFoot = new THREE.MeshStandardMaterial({ color: "#d2a25a", roughness: 0.5 });

  const addMesh = (geometry: THREE.BufferGeometry, material: THREE.Material | THREE.Material[]) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  const A = (92 * Math.PI) / 180;
  const FLOOR = 0.07;
  const SEAT_R0 = 0.8;
  const SEAT_R1 = 1.34;
  const BACK_R0 = 1.3;
  const BACK_R1 = 1.47;
  const SEAT_H = 0.44;
  const BACK_H = 1.08;
  const SEAT_TOP = FLOOR + SEAT_H;
  const CHANNELS = 26;

  const seatGeometry = sweepUpholstery({
    A,
    channels: CHANNELS,
    seg: 12,
    profile: roundedProfile(SEAT_R0, SEAT_R1, FLOOR, SEAT_TOP, 0.075, 0.03, 0.02, 0.02),
    depth: 0.024,
    topWeight: 1,
    yMin: FLOOR,
    rMid: (SEAT_R0 + SEAT_R1) / 2,
    ao: (radius, y, nr, ny) => {
      if (ny < -0.5) return 0.3;
      let shade = 1;
      if (ny > 0.3) shade *= 0.62 + 0.38 * smooth(SEAT_R1, SEAT_R1 - 0.26, radius);
      if (nr < -0.3) shade *= 0.5 + 0.5 * smooth(FLOOR, FLOOR + 0.24, y);
      return shade;
    },
  });
  addMesh(seatGeometry, mint);

  const backGeometry = sweepUpholstery({
    A,
    channels: CHANNELS,
    seg: 12,
    profile: roundedProfile(BACK_R0, BACK_R1, FLOOR, FLOOR + BACK_H, 0.06, 0.06, 0.02, 0.02),
    depth: 0.028,
    topWeight: 0.5,
    yMin: FLOOR,
    rMid: (BACK_R0 + BACK_R1) / 2,
    ao: (_radius, y, nr, ny) => {
      if (ny < -0.5) return 0.3;
      return nr < -0.3 ? 0.5 + 0.5 * smooth(SEAT_TOP, SEAT_TOP + 0.3, y) : 1;
    },
  });
  addMesh(backGeometry, mint);

  const panelShape = roundedPolyShape(
    [[0.775, FLOOR], [1.505, FLOOR], [1.505, 1.175], [1.27, 1.175], [1.27, 0.585], [0.775, 0.585]],
    [0.02, 0.03, 0.05, 0.05, 0.04, 0.05],
  );
  const panelDepth = 0.03;
  const panelGeometry = new THREE.ExtrudeGeometry(panelShape, {
    depth: panelDepth,
    bevelEnabled: true,
    bevelSize: 0.006,
    bevelThickness: 0.006,
    bevelSegments: 4,
    curveSegments: 18,
  });
  const footGeometry = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.011, 0),
      new THREE.Vector2(0.0125, 0.003),
      new THREE.Vector2(0.017, FLOOR * 0.7),
      new THREE.Vector2(0.02, FLOOR + 0.012),
      new THREE.Vector2(0, FLOOR + 0.012),
    ],
    32,
  );
  for (const sign of [-1, 1]) {
    const alpha = sign * A;
    const pivot = new THREE.Group();
    pivot.rotation.y = Math.PI / 2 - alpha;
    const panel = new THREE.Mesh(panelGeometry, [oakFace, oakEdge]);
    panel.castShadow = panel.receiveShadow = true;
    panel.position.z = sign > 0 ? 0 : -panelDepth;
    pivot.add(panel);
    group.add(pivot);
    for (const radius of [0.92, 1.38]) {
      const foot = new THREE.Mesh(footGeometry, oakFoot);
      foot.castShadow = foot.receiveShadow = true;
      const tangent = sign * panelDepth / 2;
      foot.position.set(
        radius * Math.sin(alpha) + tangent * Math.cos(alpha),
        0,
        -radius * Math.cos(alpha) + tangent * Math.sin(alpha),
      );
      group.add(foot);
    }
  }
  return group;
}

export function buildOriginalCurvedBoothTable(): THREE.Group {
  const group = new THREE.Group();
  const oakTex = makeOakTexture().clone();
  registerCachedTexture(oakTex);
  oakTex.needsUpdate = true;
  oakTex.center.set(0.5, 0.5);
  oakTex.rotation = 0.5;
  const tableWood = new THREE.MeshPhysicalMaterial({
    map: oakTex,
    bumpMap: oakTex,
    bumpScale: 0.5,
    roughness: 0.46,
    clearcoat: 0.2,
    clearcoatRoughness: 0.45,
  });
  const metal = new THREE.MeshStandardMaterial({
    color: "#161616",
    metalness: 0.35,
    roughness: 0.58,
    envMapIntensity: 0.8,
  });
  const radius = 0.52;
  const bevel = 0.012;
  const bevelThickness = 0.006;
  const topGeometry = new THREE.ExtrudeGeometry(
    (() => {
      const shape = new THREE.Shape();
      shape.absarc(0, 0, radius - bevel, 0, Math.PI * 2, false);
      return shape;
    })(),
    {
      depth: 0.028,
      bevelEnabled: true,
      bevelSize: bevel,
      bevelThickness,
      bevelSegments: 6,
      curveSegments: 128,
    },
  );
  topGeometry.rotateX(-Math.PI / 2);
  const top = new THREE.Mesh(topGeometry, tableWood);
  top.position.set(0, 0.72 + bevelThickness, 0.1);
  top.castShadow = top.receiveShadow = true;
  group.add(top);

  const pedestalGeometry = new THREE.LatheGeometry(
    [
      [0, 0], [0.3, 0], [0.316, 0.003], [0.322, 0.01], [0.316, 0.017], [0.3, 0.0195],
      [0.07, 0.0205], [0.045, 0.024], [0.035, 0.032], [0.0305, 0.045], [0.0305, 0.69],
      [0.036, 0.7], [0.05, 0.712], [0.09, 0.717], [0.092, 0.72], [0, 0.72],
    ].map(([r, y]) => new THREE.Vector2(r, y)),
    96,
  );
  const pedestal = new THREE.Mesh(pedestalGeometry, metal);
  pedestal.position.set(0, 0, 0.1);
  pedestal.castShadow = pedestal.receiveShadow = true;
  group.add(pedestal);
  return group;
}

/* ------------------------------------------------------------------ component */

export default function CurvedBooth() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current!;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#efe9e1");

    const camera = new THREE.PerspectiveCamera(32, mount.clientWidth / mount.clientHeight, 0.1, 50);
    camera.position.set(1.8, 2.4, 4.6);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    mount.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.6;
    const key = new THREE.DirectionalLight(0xfff0dc, 2.1);
    key.position.set(-2.6, 4.6, 3.4);
    key.castShadow = true;
    key.shadow.mapSize.set(4096, 4096);
    key.shadow.bias = -0.0002;
    key.shadow.normalBias = 0.018;
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 14;
    Object.assign(key.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.6 });
    scene.add(key);
    scene.add(new THREE.HemisphereLight(0xffffff, 0xcdbfae, 0.38));
    const rim = new THREE.DirectionalLight(0xd6e8ff, 0.55);
    rim.position.set(3, 2.6, -3.2);
    scene.add(rim);

    const disposables: { dispose: () => void }[] = [];
    const tracked = new Set<object>();
    const track = <T extends { dispose: () => void }>(resource: T): T => {
      if (!tracked.has(resource)) {
        tracked.add(resource);
        disposables.push(resource);
      }
      return resource;
    };
    const trackGroupAssets = (root: THREE.Object3D) => {
      root.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        track(object.geometry);
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((material) => {
          track(material);
          if (!(material instanceof THREE.MeshStandardMaterial)) return;
          [material.map, material.bumpMap, material.normalMap, material.roughnessMap].forEach((texture) => {
            if (!texture) return;
            texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
            track(texture);
          });
        });
      });
    };

    const booth = buildOriginalCurvedBooth();
    const table = buildOriginalCurvedBoothTable();
    trackGroupAssets(booth);
    trackGroupAssets(table);
    scene.add(booth, table);

    /* ---------- floor: shadow catcher + soft contact decal ---------- */
    const A = (92 * Math.PI) / 180;
    const TZ = 0.1;
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), track(new THREE.ShadowMaterial({ opacity: 0.16 })));
    track(ground.geometry);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.001;
    ground.receiveShadow = true;
    scene.add(ground);

    const contactTex = track(makeContactTexture(A, TZ));
    const decal = new THREE.Mesh(
      track(new THREE.PlaneGeometry(5.12, 5.12)),
      track(new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, depthWrite: false }))
    );
    decal.rotation.x = -Math.PI / 2;
    decal.position.y = 0.0006;
    decal.renderOrder = 1;
    scene.add(decal);

    /* ---------- controls / loop ---------- */
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.5, 0.2);
    controls.enableDamping = true;
    controls.minDistance = 1.5;
    controls.maxDistance = 10;
    controls.maxPolarAngle = Math.PI / 2 - 0.02;

    const ro = new ResizeObserver(() => {
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    });
    ro.observe(mount);

    let raf = 0;
    const tick = () => {
      controls.update();
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} style={{ width: "100%", height: "100%" }} />;
}