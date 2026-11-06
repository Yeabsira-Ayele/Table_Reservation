"use client";

// sofa-app/components/OakBistro.tsx
// Round oak table on a black steel pedestal + two wrap-around rattan-back armchairs with green fabric seats.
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

/* ------------------------------------------------------------------ */
/* Textures                                                            */
/* ------------------------------------------------------------------ */
const woodTextures = new Map<string, THREE.CanvasTexture>();
const caneTextureSets = new Map<string, { map: THREE.CanvasTexture; alpha: THREE.CanvasTexture }>();
let cachedFabricBump: THREE.CanvasTexture | null = null;

function woodTexture(base: string, dark: string, light: string, repeatX: number, repeatY: number, seed: number) {
  const key = `${base}:${dark}:${light}:${repeatX}:${repeatY}:${seed}`;
  const cached = woodTextures.get(key);
  if (cached) return cached;
  const rand = mulberry32(seed);
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 1024;
  const g = c.getContext("2d")!;
  g.fillStyle = base;
  g.fillRect(0, 0, 512, 1024);
  for (let i = 0; i < 24; i++) {
    g.fillStyle = rand() > 0.5 ? `rgba(${dark},${0.04 + rand() * 0.05})` : `rgba(${light},${0.04 + rand() * 0.06})`;
    g.fillRect(rand() * 512, 0, 8 + rand() * 40, 1024);
  }
  for (let i = 0; i < 1500; i++) {
    const x = rand() * 512;
    const ph = rand() * 6;
    g.strokeStyle = rand() > 0.4 ? `rgba(${dark},${0.04 + rand() * 0.12})` : `rgba(${light},${0.04 + rand() * 0.08})`;
    g.lineWidth = 0.4 + rand() * 1.5;
    g.beginPath();
    g.moveTo(x, 0);
    for (let y = 0; y <= 1024; y += 64) g.lineTo(x + Math.sin(y * 0.008 + ph) * 3 + (rand() - 0.5) * 1.2, y);
    g.stroke();
  }
  const t = registerCachedTexture(new THREE.CanvasTexture(c));
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.repeat.set(repeatX, repeatY);
  woodTextures.set(key, t);
  return t;
}

/** Cane webbing: octagonal holes + small square holes. Returns colour map and alpha (hole) map. */
function caneTextures(repeatX: number, repeatY: number) {
  const key = `${repeatX}:${repeatY}`;
  const cached = caneTextureSets.get(key);
  if (cached) return cached;
  const S = 128,
    cell = 16;
  const mk = () => {
    const c = document.createElement("canvas");
    c.width = c.height = S;
    return c;
  };

  // alpha map: white = strand, black = hole
  const ca = mk();
  const ga = ca.getContext("2d")!;
  ga.fillStyle = "#fff";
  ga.fillRect(0, 0, S, S);
  ga.fillStyle = "#000";
  const oct = (cx: number, cy: number, r: number) => {
    ga.beginPath();
    for (let k = 0; k < 8; k++) {
      const a = (Math.PI / 4) * k + Math.PI / 8;
      const x = cx + Math.cos(a) * r,
        y = cy + Math.sin(a) * r;
      if (k === 0) ga.moveTo(x, y);
      else ga.lineTo(x, y);
    }
    ga.closePath();
    ga.fill();
  };
  for (let i = 0; i < S / cell; i++) {
    for (let j = 0; j < S / cell; j++) {
      oct(i * cell + cell / 2, j * cell + cell / 2, 5.6);
      ga.fillRect(i * cell - 1.3, j * cell - 1.3, 2.6, 2.6); // small square at the crossings
    }
  }
  // colour map
  const cc = mk();
  const gc = cc.getContext("2d")!;
  gc.fillStyle = "#d9a65a";
  gc.fillRect(0, 0, S, S);
  const rand = mulberry32(13);
  for (let i = 0; i < 500; i++) {
    gc.strokeStyle = rand() > 0.5 ? "rgba(150,100,40,0.35)" : "rgba(245,205,130,0.4)";
    gc.lineWidth = 1;
    gc.beginPath();
    const x = rand() * S,
      y = rand() * S;
    gc.moveTo(x, y);
    gc.lineTo(x + (rand() > 0.5 ? 12 : 0), y + (rand() > 0.5 ? 0 : 12));
    gc.stroke();
  }
  const map = registerCachedTexture(new THREE.CanvasTexture(cc));
  const alpha = registerCachedTexture(new THREE.CanvasTexture(ca));
  for (const t of [map, alpha]) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeatX, repeatY);
    t.anisotropy = 8;
  }
  map.colorSpace = THREE.SRGBColorSpace;
  const textures = { map, alpha };
  caneTextureSets.set(key, textures);
  return textures;
}

function fabricBump() {
  if (cachedFabricBump) return cachedFabricBump;
  const rand = mulberry32(8);
  const S = 256;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;
  g.fillStyle = "#808080";
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < 9000; i++) {
    const v = 100 + rand() * 90;
    g.fillStyle = `rgba(${v},${v},${v},0.5)`;
    g.fillRect(rand() * S, rand() * S, 1 + rand() * 2, 1 + rand() * 2);
  }
  const t = registerCachedTexture(new THREE.CanvasTexture(c));
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 3);
  cachedFabricBump = t;
  return t;
}

/* ------------------------------------------------------------------ */
/* Geometry helpers                                                    */
/* ------------------------------------------------------------------ */
const UP = new THREE.Vector3(0, 1, 0);
const FWD = new THREE.Vector3(0, 0, 1);

function limb(a: THREE.Vector3, b: THREE.Vector3, r1: number, r2: number, mat: THREE.Material) {
  const len = a.distanceTo(b);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, len, 20, 1), mat);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize());
  m.castShadow = m.receiveShadow = true;
  return m;
}

function beam(a: THREE.Vector3, b: THREE.Vector3, w: number, h: number, mat: THREE.Material) {
  const len = a.distanceTo(b);
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, len), mat);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(FWD, b.clone().sub(a).normalize());
  m.castShadow = m.receiveShadow = true;
  return m;
}

function roundedPoly(pts: [number, number][], r: number) {
  const s = new THREE.Shape();
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const p0 = new THREE.Vector2(...pts[(i - 1 + n) % n]);
    const p1 = new THREE.Vector2(...pts[i]);
    const p2 = new THREE.Vector2(...pts[(i + 1) % n]);
    const a = p1.clone().addScaledVector(p0.clone().sub(p1).normalize(), r);
    const b = p1.clone().addScaledVector(p2.clone().sub(p1).normalize(), r);
    if (i === 0) s.moveTo(a.x, a.y);
    else s.lineTo(a.x, a.y);
    s.quadraticCurveTo(p1.x, p1.y, b.x, b.y);
  }
  s.closePath();
  return s;
}

const sgnPow = (v: number, e: number) => Math.sign(v) * Math.pow(Math.abs(v), e);

/** Sweep a rounded cross-section along points (rail). Ends taper to a rounded tip. */
function sweepBand(
  pts: THREE.Vector3[],
  outs: THREE.Vector3[],
  w: number,
  h: number,
  tilt: number,
  mat: THREE.Material
) {
  const N = pts.length - 1,
    M = 22;
  const pos: number[] = [],
    uv: number[] = [],
    idx: number[] = [];
  for (let i = 0; i <= N; i++) {
    const t = (i / N) * 2 - 1;
    const at = Math.abs(t);
    const cap = at > 0.95 ? Math.sqrt(Math.max(0, 1 - Math.pow((at - 0.95) / 0.05, 2))) : 1;
    for (let j = 0; j <= M; j++) {
      const al = (j / M) * Math.PI * 2;
      const u = (w / 2) * cap * sgnPow(Math.cos(al), 0.8);
      const v = (h / 2) * cap * sgnPow(Math.sin(al), 0.8);
      const ur = u * Math.cos(tilt) - v * Math.sin(tilt);
      const vy = u * Math.sin(tilt) + v * Math.cos(tilt);
      pos.push(pts[i].x + outs[i].x * ur, pts[i].y + vy, pts[i].z + outs[i].z * ur);
      uv.push(j / M, (i / N) * 3);
    }
  }
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < M; j++) {
      const a = i * (M + 1) + j,
        b = a + M + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = m.receiveShadow = true;
  return m;
}

/* ------------------------------------------------------------------ */
/* Table                                                               */
/* ------------------------------------------------------------------ */
export type OakBistroMaterials = {
  oak: THREE.MeshStandardMaterial;
  wood: THREE.MeshStandardMaterial;
  steel: THREE.MeshStandardMaterial;
  fabric: THREE.MeshStandardMaterial;
  cane: THREE.MeshStandardMaterial;
};

export function buildOriginalOakBistroTable(m: OakBistroMaterials) {
  const g = new THREE.Group();

  // round oak top (thin, softly eased edge)
  const p = new THREE.Path();
  p.moveTo(0, 0.708);
  p.lineTo(0.372, 0.708);
  p.quadraticCurveTo(0.382, 0.708, 0.382, 0.718);
  p.lineTo(0.382, 0.732);
  p.quadraticCurveTo(0.382, 0.742, 0.372, 0.742);
  p.lineTo(0, 0.742);
  const top = new THREE.Mesh(new THREE.LatheGeometry(p.getPoints(10), 96), m.oak);
  top.castShadow = top.receiveShadow = true;
  g.add(top);

  // black steel column + collar under the top
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.69, 40), m.steel);
  col.position.y = 0.02 + 0.345;
  col.castShadow = true;
  g.add(col);

  // round base disc with a rounded edge
  const bp = new THREE.Path();
  bp.moveTo(0, 0);
  bp.lineTo(0.235, 0);
  bp.quadraticCurveTo(0.25, 0, 0.25, 0.01);
  bp.quadraticCurveTo(0.25, 0.02, 0.235, 0.022);
  bp.lineTo(0.05, 0.03);
  bp.lineTo(0, 0.03);
  const base = new THREE.Mesh(new THREE.LatheGeometry(bp.getPoints(10), 96), m.steel);
  base.castShadow = base.receiveShadow = true;
  g.add(base);
  return g;
}

/* ------------------------------------------------------------------ */
/* Chair (front = +z, back = -z)                                       */
/* ------------------------------------------------------------------ */
const CZ = 0.0,
  RX = 0.27,
  RZ = 0.3,
  SPAN = 2.1;
const arcPt = (th: number, f: number, y: number) =>
  new THREE.Vector3(RX * f * Math.sin(th), y, CZ - RZ * f * Math.cos(th));
const outDir = (th: number) => new THREE.Vector3(Math.sin(th) / RX, 0, -Math.cos(th) / RZ).normalize();
const topY = (t: number) => 0.7 - 0.085 * Math.pow(Math.abs(t), 1.4);

export function buildOriginalOakBistroChair(m: OakBistroMaterials) {
  const g = new THREE.Group();
  const SEAT_Y = 0.43;

  /* ---- seat frame + cushion ---- */
  const fy = 0.395;
  const FL = new THREE.Vector3(-0.2, fy, 0.2);
  const FR = new THREE.Vector3(0.2, fy, 0.2);
  const BL = new THREE.Vector3(-0.17, fy, -0.19);
  const BR = new THREE.Vector3(0.17, fy, -0.19);
  g.add(beam(FL, FR, 0.024, 0.06, m.wood));
  g.add(beam(BL, BR, 0.024, 0.06, m.wood));
  g.add(beam(FL, BL, 0.024, 0.06, m.wood));
  g.add(beam(FR, BR, 0.024, 0.06, m.wood));

  const b = 0.014;
  const seatShape = roundedPoly(
    [
      [-0.22 + b, -0.235 + b], // front-left  (shape y = -z)
      [0.22 - b, -0.235 + b],
      [0.18 - b, 0.21 - b],
      [-0.18 + b, 0.21 - b],
    ],
    0.045
  );
  const seatGeo = new THREE.ExtrudeGeometry(seatShape, {
    depth: 0.05 - 2 * b,
    bevelEnabled: true,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 6,
    curveSegments: 8,
  });
  seatGeo.rotateX(-Math.PI / 2);
  const seat = new THREE.Mesh(seatGeo, m.fabric);
  seat.position.y = SEAT_Y + b - 0.02;
  seat.castShadow = seat.receiveShadow = true;
  g.add(seat);

  /* ---- legs: tapered, splayed ---- */
  const N = 90;
  const lowY = 0.525; // arm rail sits just above the seat
  const lowerPts: THREE.Vector3[] = [];
  const upperPts: THREE.Vector3[] = [];
  const outs: THREE.Vector3[] = [];
  for (let i = 0; i <= N; i++) {
    const t = (i / N) * 2 - 1;
    const th = t * SPAN;
    lowerPts.push(arcPt(th, 0.93, lowY));
    upperPts.push(arcPt(th, 1.12, topY(t)));
    outs.push(outDir(th));
  }
  const tipL = lowerPts[0]; // front-left arm tip
  const tipR = lowerPts[N];
  const legMats = m.wood;

  // front legs: floor -> arm tip
  for (const [tip, sx] of [
    [tipL, -1],
    [tipR, 1],
  ] as [THREE.Vector3, number][]) {
    g.add(limb(new THREE.Vector3(sx * 0.28, 0, 0.31), new THREE.Vector3(tip.x, tip.y, tip.z), 0.012, 0.0215, legMats));
  }
  // rear legs: floor -> rear seat corners / lower rail
  for (const sx of [-1, 1]) {
    const th = sx * 1.0;
    const top = arcPt(th, 0.93, lowY);
    g.add(limb(new THREE.Vector3(sx * 0.255, 0, -0.29), top, 0.011, 0.019, legMats));
  }

  /* ---- rails + cane ---- */
  g.add(sweepBand(lowerPts, outs, 0.052, 0.056, 0.0, m.wood)); // arm / lower rail
  g.add(sweepBand(upperPts, outs, 0.04, 0.05, -0.35, m.wood)); // top rail, leaning out

  // cane band between the rails (a flared cone section)
  const spanC = SPAN - 0.03;
  const NC = 120;
  const pos: number[] = [],
    uv: number[] = [],
    idx: number[] = [];
  for (let i = 0; i <= NC; i++) {
    const t = (i / NC) * 2 - 1;
    const th = t * (spanC / SPAN) * SPAN;
    const lo = arcPt(th, 0.93, lowY + 0.02);
    const hi = arcPt(th, 1.12, topY(th / SPAN) - 0.015);
    for (let j = 0; j <= 1; j++) {
      const p = lo.clone().lerp(hi, j);
      pos.push(p.x, p.y, p.z);
      uv.push(i / NC, j);
    }
  }
  for (let i = 0; i < NC; i++) {
    const a = i * 2,
      c = a + 2;
    idx.push(a, c, a + 1, c, c + 1, a + 1);
  }
  const caneGeo = new THREE.BufferGeometry();
  caneGeo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  caneGeo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  caneGeo.setIndex(idx);
  caneGeo.computeVertexNormals();
  const cane = new THREE.Mesh(caneGeo, m.cane);
  cane.castShadow = true;
  cane.receiveShadow = true;
  g.add(cane);

  // two thin wooden posts closing the cane at the sides of the back
  for (const sx of [-1, 1]) {
    const th = sx * 0.55;
    const lo = arcPt(th, 0.93, lowY);
    const hi = arcPt(th, 1.12, topY(th / SPAN));
    g.add(limb(lo, hi, 0.01, 0.01, m.wood));
  }

  return g;
}

export function createOakBistroMaterials(): OakBistroMaterials {
  const oakTex = woodTexture("#dba765", "150,95,40", "245,200,130", 1, 1, 4);
  const woodTex = woodTexture("#a9592b", "90,35,12", "215,130,80", 1, 1, 17);
  const { map: caneMap, alpha: caneAlpha } = caneTextures(14, 2.2);
  const bump = fabricBump();
  return {
    oak: new THREE.MeshStandardMaterial({ map: oakTex, roughness: 0.5, side: THREE.DoubleSide }),
    wood: new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.42 }),
    steel: new THREE.MeshStandardMaterial({ color: "#1a1a1a", roughness: 0.5, metalness: 0.35, side: THREE.DoubleSide }),
    fabric: new THREE.MeshStandardMaterial({ color: "#6c7d49", roughness: 0.95, bumpMap: bump, bumpScale: 0.8 }),
    cane: new THREE.MeshStandardMaterial({
      map: caneMap,
      alphaMap: caneAlpha,
      alphaTest: 0.5,
      side: THREE.DoubleSide,
      roughness: 0.6,
    }),
  };
}

/* ------------------------------------------------------------------ */
export default function OakBistro() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current!;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#f6f6f4");

    const camera = new THREE.PerspectiveCamera(30, mount.clientWidth / mount.clientHeight, 0.1, 50);
    camera.position.set(0.2, 1.0, 2.5);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    mount.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.5;
    const key = new THREE.DirectionalLight(0xffffff, 1.3);
    key.position.set(1.5, 3.5, 2.5);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.radius = 6;
    Object.assign(key.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2 });
    scene.add(key);

    const mats = createOakBistroMaterials();
    const oakTex = mats.oak.map as THREE.CanvasTexture;
    const woodTex = mats.wood.map as THREE.CanvasTexture;
    const caneMap = mats.cane.map as THREE.CanvasTexture;
    const caneAlpha = mats.cane.alphaMap as THREE.CanvasTexture;
    const bump = mats.fabric.bumpMap as THREE.CanvasTexture;

    const set = new THREE.Group();
    set.add(buildOriginalOakBistroTable(mats));

    const left = buildOriginalOakBistroChair(mats);
    left.position.set(-0.68, 0, 0);
    left.rotation.y = Math.PI / 2;
    set.add(left);

    const right = buildOriginalOakBistroChair(mats);
    right.position.set(0.68, 0, 0);
    right.rotation.y = -Math.PI / 2;
    set.add(right);
    scene.add(set);

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({ opacity: 0.17 }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.4, 0);
    controls.enableDamping = true;
    controls.minDistance = 1.2;
    controls.maxDistance = 7;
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
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) o.geometry.dispose();
      });
      Object.values(mats).forEach((mt) => mt.dispose());
      [oakTex, woodTex, caneMap, caneAlpha, bump].forEach((t) => t.dispose());
      pmrem.dispose();
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} style={{ width: "100%", height: "100%" }} />;
}