"use client";

// app/components/DiningSet.tsx
// Round walnut table with marble inset top + two curved-rail elbow chairs.
// npm i three @types/three
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { registerCachedTexture } from "../textureCache";

/* ------------------------------------------------------------------ */
/* Deterministic random so the textures look the same every load       */
/* ------------------------------------------------------------------ */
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
/* Procedural textures                                                 */
/* ------------------------------------------------------------------ */
function makeWalnutCanvas() {
  const rand = mulberry32(11);
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 1024;
  const g = c.getContext("2d")!;
  g.fillStyle = "#b06a31";
  g.fillRect(0, 0, c.width, c.height);

  // broad tonal bands
  for (let i = 0; i < 30; i++) {
    const x = rand() * 512;
    const w = 10 + rand() * 50;
    g.fillStyle = `rgba(${rand() > 0.5 ? "120,60,20" : "215,140,70"},${0.05 + rand() * 0.07})`;
    g.fillRect(x, 0, w, 1024);
  }
  // fine grain streaks running along the length
  for (let i = 0; i < 1600; i++) {
    const x = rand() * 512;
    const phase = rand() * 6;
    const dark = rand() > 0.35;
    g.strokeStyle = dark
      ? `rgba(${60 + rand() * 40},${28 + rand() * 18},10,${0.04 + rand() * 0.14})`
      : `rgba(235,170,100,${0.04 + rand() * 0.08})`;
    g.lineWidth = 0.4 + rand() * 1.6;
    g.beginPath();
    g.moveTo(x, 0);
    for (let y = 0; y <= 1024; y += 64) {
      g.lineTo(x + Math.sin(y * 0.008 + phase) * 4 + (rand() - 0.5) * 1.5, y);
    }
    g.stroke();
  }
  return c;
}

const walnutTextures = new Map<string, THREE.CanvasTexture>();
let cachedMarbleTexture: THREE.CanvasTexture | null = null;
let cachedFabricTexture: THREE.CanvasTexture | null = null;

function walnutTexture(repeatX: number, repeatY: number, rotate = false) {
  const key = `${repeatX}:${repeatY}:${rotate}`;
  const cached = walnutTextures.get(key);
  if (cached) return cached;
  const t = registerCachedTexture(new THREE.CanvasTexture(makeWalnutCanvas()));
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.repeat.set(repeatX, repeatY);
  if (rotate) {
    t.center.set(0.5, 0.5);
    t.rotation = Math.PI / 2;
  }
  walnutTextures.set(key, t);
  return t;
}

function makeMarbleTexture() {
  if (cachedMarbleTexture) return cachedMarbleTexture;
  const rand = mulberry32(5);
  const S = 1024;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;
  g.fillStyle = "#15100c";
  g.fillRect(0, 0, S, S);

  // soft cloudy variation
  for (let i = 0; i < 60; i++) {
    const x = rand() * S,
      y = rand() * S,
      r = 80 + rand() * 260;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    const warm = rand() > 0.5;
    gr.addColorStop(0, warm ? "rgba(88,62,40,0.20)" : "rgba(40,34,30,0.28)");
    gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, S, S);
  }

  type Branch = [number, number, number, number, number];
  const vein = (
    x: number,
    y: number,
    ang: number,
    steps: number,
    width: number,
    color: string,
    glow: string,
    depth: number
  ) => {
    const branches: Branch[] = [];
    g.save();
    g.strokeStyle = color;
    g.shadowColor = glow;
    g.shadowBlur = 5;
    g.lineWidth = width;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(x, y);
    let cx = x,
      cy = y,
      a = ang;
    for (let i = 0; i < steps; i++) {
      a += (rand() - 0.5) * 0.45;
      cx += Math.cos(a) * 7;
      cy += Math.sin(a) * 7;
      g.lineTo(cx, cy);
      if (depth > 0 && rand() < 0.035) {
        branches.push([cx, cy, a + (rand() - 0.5) * 2.4, steps * (0.25 + rand() * 0.3), width * 0.65]);
      }
    }
    g.stroke();
    g.restore();
    for (const [bx, by, ba, bs, bw] of branches) {
      vein(bx, by, ba, Math.floor(bs), Math.max(bw, 0.4), color, glow, depth - 1);
    }
  };

  // long pale veins crossing the slab
  vein(-10, S * 0.28, 0.05, 160, 3.2, "rgba(235,228,214,0.92)", "rgba(255,255,255,0.5)", 1);
  vein(S * 0.15, S * 0.62, -0.25, 140, 2.4, "rgba(230,222,205,0.8)", "rgba(255,255,255,0.4)", 1);
  vein(S * 0.55, -10, 1.45, 120, 2, "rgba(225,215,195,0.65)", "rgba(255,255,255,0.35)", 1);
  // many gold veins
  for (let i = 0; i < 26; i++) {
    vein(
      rand() * S,
      rand() * S,
      rand() * Math.PI * 2,
      30 + Math.floor(rand() * 70),
      0.7 + rand() * 1.6,
      `rgba(${195 + rand() * 30},${140 + rand() * 40},${50 + rand() * 30},${0.55 + rand() * 0.4})`,
      "rgba(220,160,60,0.7)",
      2
    );
  }
  const t = registerCachedTexture(new THREE.CanvasTexture(c));
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  cachedMarbleTexture = t;
  return t;
}

function makeFabricTexture() {
  if (cachedFabricTexture) return cachedFabricTexture;
  const rand = mulberry32(23);
  const S = 256;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;
  g.fillStyle = "#e6e1d6";
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < 9000; i++) {
    const v = 190 + rand() * 60;
    g.fillStyle = `rgba(${v},${v - 4},${v - 12},${0.25 + rand() * 0.4})`;
    g.fillRect(rand() * S, rand() * S, 1 + rand() * 2.5, 1);
  }
  // faint weave
  g.strokeStyle = "rgba(150,140,125,0.12)";
  g.lineWidth = 1;
  for (let i = 0; i < S; i += 3) {
    g.beginPath();
    g.moveTo(0, i);
    g.lineTo(S, i);
    g.stroke();
  }
  const t = registerCachedTexture(new THREE.CanvasTexture(c));
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 3);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  cachedFabricTexture = t;
  return t;
}

/* ------------------------------------------------------------------ */
/* Geometry helpers                                                    */
/* ------------------------------------------------------------------ */
const UP = new THREE.Vector3(0, 1, 0);
const FWD = new THREE.Vector3(0, 0, 1);

/** Tapered round limb from a (radius r1) to b (radius r2). */
function limb(a: THREE.Vector3, b: THREE.Vector3, r1: number, r2: number, mat: THREE.Material) {
  const len = a.distanceTo(b);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, len, 20, 1), mat);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize());
  m.castShadow = m.receiveShadow = true;
  return m;
}

/** Flat box beam between two points at (roughly) the same height. */
function beam(a: THREE.Vector3, b: THREE.Vector3, w: number, h: number, mat: THREE.Material) {
  const len = a.distanceTo(b);
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, len), mat);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(FWD, b.clone().sub(a).normalize());
  m.castShadow = m.receiveShadow = true;
  return m;
}

function ball(p: THREE.Vector3, r: number, mat: THREE.Material) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), mat);
  m.position.copy(p);
  m.castShadow = true;
  return m;
}

function roundedPoly(pts: [number, number][], r: number) {
  const s = new THREE.Shape();
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const p0 = new THREE.Vector2(...pts[(i - 1 + n) % n]);
    const p1 = new THREE.Vector2(...pts[i]);
    const p2 = new THREE.Vector2(...pts[(i + 1) % n]);
    const v1 = p0.clone().sub(p1).normalize();
    const v2 = p2.clone().sub(p1).normalize();
    const a = p1.clone().addScaledVector(v1, r);
    const b = p1.clone().addScaledVector(v2, r);
    if (i === 0) s.moveTo(a.x, a.y);
    else s.lineTo(a.x, a.y);
    s.quadraticCurveTo(p1.x, p1.y, b.x, b.y);
  }
  s.closePath();
  return s;
}

/* ------------------------------------------------------------------ */
/* Table                                                               */
/* ------------------------------------------------------------------ */
export function buildOriginalDiningTable(m: DiningSetMaterials) {
  const g = new THREE.Group();

  // Walnut rim: lathe profile with a rounded bead and an undercut
  const p = new THREE.Path();
  p.moveTo(0, 0.676);
  p.lineTo(0.41, 0.676);
  p.quadraticCurveTo(0.462, 0.678, 0.476, 0.704);
  p.quadraticCurveTo(0.486, 0.728, 0.472, 0.742);
  p.quadraticCurveTo(0.458, 0.752, 0.444, 0.74);
  p.lineTo(0.436, 0.722);
  p.lineTo(0, 0.722);
  const rim = new THREE.Mesh(new THREE.LatheGeometry(p.getPoints(28), 128), m.rim);
  rim.castShadow = rim.receiveShadow = true;
  g.add(rim);

  // Marble inset (side, top, bottom)
  const marble = new THREE.Mesh(new THREE.CylinderGeometry(0.438, 0.438, 0.024, 96), [
    m.marbleEdge,
    m.marble,
    m.marbleEdge,
  ]);
  marble.position.y = 0.727;
  marble.rotation.y = 0.6;
  marble.receiveShadow = true;
  g.add(marble);

  // Three splayed "K" legs joined by a Y-shaped stretcher
  const jointY = 0.46;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 32), m.wood);
  hub.position.y = jointY;
  hub.castShadow = true;
  g.add(hub);

  for (let k = 0; k < 3; k++) {
    const a = Math.PI + (k * Math.PI * 2) / 3;
    const dx = Math.sin(a),
      dz = Math.cos(a);
    const top = new THREE.Vector3(dx * 0.27, 0.69, dz * 0.27);
    const joint = new THREE.Vector3(dx * 0.165, jointY, dz * 0.165);
    const foot = new THREE.Vector3(dx * 0.335, 0.012, dz * 0.335);

    g.add(limb(top, joint, 0.026, 0.031, m.wood));
    g.add(limb(joint, foot, 0.031, 0.02, m.wood));
    g.add(ball(top, 0.026, m.wood));
    g.add(ball(joint, 0.031, m.wood));

    // stretcher arm
    g.add(beam(new THREE.Vector3(0, jointY, 0), joint, 0.04, 0.05, m.wood));

    // little foot cap
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.0205, 0.021, 0.014, 20), m.cap);
    cap.position.set(foot.x, 0.007, foot.z);
    g.add(cap);
  }
  return g;
}

/* ------------------------------------------------------------------ */
/* Chair (front faces +Z, back at -Z)                                  */
/* ------------------------------------------------------------------ */
export function buildOriginalDiningChair(m: DiningSetMaterials) {
  const g = new THREE.Group();

  // Upholstered seat (trapezoid: wider at the front)
  const seatPts: [number, number][] = [
    [-0.215, -0.215], // front-left  (shape y = -z)
    [0.215, -0.215],
    [0.185, 0.2], // back-right
    [-0.185, 0.2],
  ];
  const seatShape = roundedPoly(seatPts, 0.035);
  const seatGeo = new THREE.ExtrudeGeometry(seatShape, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 5,
    curveSegments: 8,
  });
  seatGeo.rotateX(-Math.PI / 2); // shape y -> -z, extrusion -> +y
  const seat = new THREE.Mesh(seatGeo, m.fabric);
  seat.position.y = 0.416;
  seat.castShadow = seat.receiveShadow = true;
  g.add(seat);

  // Walnut seat frame
  const fy = 0.388;
  const FL = new THREE.Vector3(-0.2, fy, 0.2);
  const FR = new THREE.Vector3(0.2, fy, 0.2);
  const BL = new THREE.Vector3(-0.172, fy, -0.18);
  const BR = new THREE.Vector3(0.172, fy, -0.18);
  g.add(beam(FL, FR, 0.026, 0.05, m.wood));
  g.add(beam(BL, BR, 0.026, 0.05, m.wood));
  g.add(beam(FL, BL, 0.026, 0.05, m.wood));
  g.add(beam(FR, BR, 0.026, 0.05, m.wood));

  // Legs: front pair short & slightly splayed, rear pair run up into the rail
  const footCap = (x: number, z: number) => {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.0115, 0.012, 0.01, 16), m.cap);
    c.position.set(x, 0.005, z);
    g.add(c);
  };
  for (const s of [-1, 1]) {
    g.add(limb(new THREE.Vector3(s * 0.214, 0.01, 0.214), new THREE.Vector3(s * 0.2, 0.4, 0.2), 0.0115, 0.0175, m.wood));
    footCap(s * 0.214, 0.214);
    g.add(limb(new THREE.Vector3(s * 0.182, 0.01, -0.2), new THREE.Vector3(s * 0.168, 0.728, -0.158), 0.0115, 0.0165, m.wood));
    footCap(s * 0.182, -0.2);
  }

  // Swept, tapered top rail: tall & wide at the back, slim at the tips,
  // leaning outward at the top and dipping down toward the ends.
  const Rm = 0.2,
    cz = -0.05,
    y0 = 0.75,
    span = 1.8; // half-angle in radians
  const N = 140,
    M = 24;
  const pos: number[] = [],
    uv: number[] = [],
    idx: number[] = [];
  const tilt = -0.42; // top of the section leans outward
  const sgnPow = (v: number, e: number) => Math.sign(v) * Math.pow(Math.abs(v), e);
  for (let i = 0; i <= N; i++) {
    const t = (i / N) * 2 - 1; // -1..1 along the rail
    const at = Math.abs(t);
    const th = t * span;
    const rx = Math.sin(th),
      rz = -Math.cos(th);
    const h = 0.082 - 0.044 * Math.pow(at, 1.3);
    const w = 0.05 - 0.014 * at;
    // round off the tip
    const cap = at > 0.93 ? Math.sqrt(Math.max(0, 1 - Math.pow((at - 0.93) / 0.07, 2))) : 1;
    const cy = y0 - 0.032 * at * at;
    const cx = Rm * rx,
      czz = cz + Rm * rz;
    for (let j = 0; j <= M; j++) {
      const al = (j / M) * Math.PI * 2;
      const u = (w / 2) * cap * sgnPow(Math.cos(al), 0.75);
      const v = (h / 2) * cap * sgnPow(Math.sin(al), 0.75);
      const ur = u * Math.cos(tilt) - v * Math.sin(tilt);
      const vy = u * Math.sin(tilt) + v * Math.cos(tilt);
      pos.push(cx + rx * ur, cy + vy, czz + rz * ur);
      uv.push(j / M, (i / N) * 1.4);
    }
  }
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < M; j++) {
      const a = i * (M + 1) + j,
        b = a + M + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const railGeo = new THREE.BufferGeometry();
  railGeo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  railGeo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  railGeo.setIndex(idx);
  railGeo.computeVertexNormals();
  const railMesh = new THREE.Mesh(railGeo, new THREE.MeshStandardMaterial({
    map: m.wood.map,
    color: m.wood.color,
    roughness: 0.4,
    side: THREE.DoubleSide,
  }));
  railMesh.castShadow = railMesh.receiveShadow = true;
  g.add(railMesh);

  return g;
}

/* ------------------------------------------------------------------ */
export type DiningSetMaterials = {
  wood: THREE.MeshStandardMaterial;
  woodFlat: THREE.MeshStandardMaterial;
  rim: THREE.MeshStandardMaterial;
  cap: THREE.MeshStandardMaterial;
  marble: THREE.MeshPhysicalMaterial;
  marbleEdge: THREE.MeshStandardMaterial;
  fabric: THREE.MeshStandardMaterial;
};

export function createDiningSetMaterials(): DiningSetMaterials {
  const marbleTex = makeMarbleTexture();
  const fabricTex = makeFabricTexture();
  const woodTex = walnutTexture(1, 1);
  const woodFlatTex = walnutTexture(3, 3);
  const rimTex = walnutTexture(1, 6, true);
  return {
    wood: new THREE.MeshStandardMaterial({ map: woodTex, color: "#ecd9b8", roughness: 0.5 }),
    woodFlat: new THREE.MeshStandardMaterial({ map: woodFlatTex, color: "#ecd9b8", roughness: 0.5 }),
    rim: new THREE.MeshStandardMaterial({ map: rimTex, color: "#ecd9b8", roughness: 0.45, side: THREE.DoubleSide }),
    cap: new THREE.MeshStandardMaterial({ color: "#5b3419", roughness: 0.6 }),
    marble: new THREE.MeshPhysicalMaterial({
      map: marbleTex,
      color: "#9a9a9a",
      roughness: 0.18,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.0,
    }),
    marbleEdge: new THREE.MeshStandardMaterial({ color: "#1a1410", roughness: 0.3 }),
    fabric: new THREE.MeshStandardMaterial({
      map: fabricTex,
      color: "#e8e4dc",
      bumpMap: fabricTex,
      bumpScale: 0.6,
      roughness: 0.95,
    }),
  };
}

export default function DiningSet() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current!;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#f6f6f4");

    const camera = new THREE.PerspectiveCamera(30, mount.clientWidth / mount.clientHeight, 0.1, 50);
    camera.position.set(0.35, 0.95, 2.05);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    mount.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.45;
    const key = new THREE.DirectionalLight(0xffffff, 1.1);
    key.position.set(1.5, 3.5, 2.5);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.radius = 6;
    Object.assign(key.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2 });
    scene.add(key);

    // Materials
    const mats = createDiningSetMaterials();
    const marbleTex = mats.marble.map as THREE.CanvasTexture;
    const fabricTex = mats.fabric.map as THREE.CanvasTexture;
    const woodTex = mats.wood.map as THREE.CanvasTexture;
    const woodFlatTex = mats.woodFlat.map as THREE.CanvasTexture;
    const rimTex = mats.rim.map as THREE.CanvasTexture;

    const set = new THREE.Group();
    set.add(buildOriginalDiningTable(mats));

    const left = buildOriginalDiningChair(mats);
    left.position.set(-0.7, 0, 0.0);
    left.rotation.y = Math.PI / 2 - 0.12;
    set.add(left);

    const right = buildOriginalDiningChair(mats);
    right.position.set(0.7, 0, 0.0);
    right.rotation.y = -Math.PI / 2 + 0.12;
    set.add(right);

    scene.add(set);

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({ opacity: 0.16 }));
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
      [marbleTex, fabricTex, woodTex, woodFlatTex, rimTex].forEach((t) => t.dispose());
      pmrem.dispose();
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} style={{ width: "100%", height: "100vh" }} />;
}