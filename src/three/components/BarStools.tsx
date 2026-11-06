"use client";

// sofa-app/components/BarStools.tsx
// Two counter stools: suede seat + two-tier curved back, tube rail, bronze legs, steel rod footrest.
// Set in front of a fluted green wall on an oak floor, like the photo.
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

/* ---------- textures ---------- */
let cachedSuedeTexture: THREE.CanvasTexture | null = null;

function makeSuedeTexture() {
  if (cachedSuedeTexture) return cachedSuedeTexture;
  const rand = mulberry32(3);
  const S = 256;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;
  g.fillStyle = "#808080";
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < 9000; i++) {
    const v = 110 + rand() * 80;
    g.fillStyle = `rgba(${v},${v},${v},0.5)`;
    g.fillRect(rand() * S, rand() * S, 1 + rand() * 1.5, 1 + rand() * 1.5);
  }
  const t = registerCachedTexture(new THREE.CanvasTexture(c));
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 3);
  cachedSuedeTexture = t;
  return t;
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
  t.repeat.set(4, 4);
  return t;
}

/* ---------- geometry helpers ---------- */
const UP = new THREE.Vector3(0, 1, 0);

function limb(a: THREE.Vector3, b: THREE.Vector3, r1: number, r2: number, mat: THREE.Material, seg = 20) {
  const len = a.distanceTo(b);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, len, seg, 1), mat);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize());
  m.castShadow = m.receiveShadow = true;
  return m;
}

function beam(a: THREE.Vector3, b: THREE.Vector3, w: number, h: number, mat: THREE.Material) {
  const len = a.distanceTo(b);
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, len), mat);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), b.clone().sub(a).normalize());
  m.castShadow = m.receiveShadow = true;
  return m;
}

function ball(p: THREE.Vector3, r: number, mat: THREE.Material) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), mat);
  m.position.copy(p);
  m.castShadow = true;
  return m;
}

/** Pillowy crescent band wrapping the back (back = -z). span = half angle in radians. */
function backBand(Ro: number, Ri: number, span: number, yb: number, h: number, b: number, mat: THREE.Material) {
  const o = Ro - b,
    i = Ri + b;
  const Rm = (o + i) / 2,
    rr = (o - i) / 2;
  const a0 = Math.PI / 2 - span,
    a1 = Math.PI / 2 + span;
  const s = new THREE.Shape();
  s.moveTo(Math.cos(a0) * o, Math.sin(a0) * o);
  s.absarc(0, 0, o, a0, a1, false);
  s.absarc(Math.cos(a1) * Rm, Math.sin(a1) * Rm, rr, a1, a1 + Math.PI, false);
  s.absarc(0, 0, i, a1, a0, true);
  s.absarc(Math.cos(a0) * Rm, Math.sin(a0) * Rm, rr, a0 + Math.PI, a0 + Math.PI * 2, false);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: h - 2 * b,
    bevelEnabled: true,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 8,
    curveSegments: 48,
  });
  geo.rotateX(-Math.PI / 2); // shape y -> -z (back), extrusion -> +y
  const m = new THREE.Mesh(geo, mat);
  m.position.y = yb + b;
  m.castShadow = m.receiveShadow = true;
  return m;
}

/* ---------- stool (front = +z, back = -z) ---------- */
export type BarStoolMaterials = { fabric: THREE.Material; frame: THREE.Material; steel: THREE.Material };

export function buildOriginalBarStool(m: BarStoolMaterials) {
  const g = new THREE.Group();
  const SEAT_Y = 0.6;

  // ---- legs ----
  const legTop = (sx: number, sz: number): THREE.Vector3 =>
    sz > 0 ? new THREE.Vector3(sx * 0.175, SEAT_Y, 0.175) : new THREE.Vector3(sx * 0.173, 0.965, -0.173);
  const legFoot = (sx: number, sz: number) => new THREE.Vector3(sx * 0.205, 0.0, sz * 0.205);
  const legAt = (sx: number, sz: number, y: number) => {
    const t = legTop(sx, sz);
    const f = legFoot(sx, sz);
    return f.clone().lerp(t, y / t.y);
  };

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const top = legTop(sx, sz);
      const foot = legFoot(sx, sz);
      g.add(limb(foot, top, 0.0115, sz > 0 ? 0.0165 : 0.015, m.frame));
      g.add(ball(foot.clone().setY(0.0115), 0.0115, m.frame));
      if (sz < 0) g.add(ball(top, 0.015, m.frame));
    }
  }

  // ---- seat frame (flat bronze rectangle + corner braces) ----
  const fy = SEAT_Y - 0.022;
  const FL = new THREE.Vector3(-0.185, fy, 0.185);
  const FR = new THREE.Vector3(0.185, fy, 0.185);
  const BL = new THREE.Vector3(-0.185, fy, -0.185);
  const BR = new THREE.Vector3(0.185, fy, -0.185);
  g.add(beam(FL, FR, 0.022, 0.04, m.frame));
  g.add(beam(BL, BR, 0.022, 0.04, m.frame));
  g.add(beam(FL, BL, 0.022, 0.04, m.frame));
  g.add(beam(FR, BR, 0.022, 0.04, m.frame));
  const d = 0.17;
  g.add(beam(new THREE.Vector3(-d, fy - 0.005, -d), new THREE.Vector3(0, fy - 0.005, 0), 0.018, 0.03, m.frame));
  g.add(beam(new THREE.Vector3(d, fy - 0.005, -d), new THREE.Vector3(0, fy - 0.005, 0), 0.018, 0.03, m.frame));
  g.add(beam(new THREE.Vector3(-d, fy - 0.005, d), new THREE.Vector3(0, fy - 0.005, 0), 0.018, 0.03, m.frame));
  g.add(beam(new THREE.Vector3(d, fy - 0.005, d), new THREE.Vector3(0, fy - 0.005, 0), 0.018, 0.03, m.frame));

  // ---- seat cushion: rounded oval slab ----
  const b = 0.016;
  const seatShape = new THREE.Shape();
  seatShape.absellipse(0, 0, 0.215 - b, 0.2 - b, 0, Math.PI * 2, false, 0);
  const seatGeo = new THREE.ExtrudeGeometry(seatShape, {
    depth: 0.07 - 2 * b,
    bevelEnabled: true,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 8,
    curveSegments: 64,
  });
  seatGeo.rotateX(-Math.PI / 2);
  const seat = new THREE.Mesh(seatGeo, m.fabric);
  seat.position.set(0, SEAT_Y + b - 0.002, 0.005);
  seat.castShadow = seat.receiveShadow = true;
  g.add(seat);

  // ---- back: two pillowy tiers + curved tube rail on the outside ----
  g.add(backBand(0.222, 0.148, 1.22, 0.715, 0.125, 0.02, m.fabric)); // lower tier
  g.add(backBand(0.238, 0.14, 1.28, 0.838, 0.138, 0.024, m.fabric)); // upper tier (overhangs)

  const railPts: THREE.Vector3[] = [];
  const r = 0.246;
  for (let i = 0; i <= 40; i++) {
    const th = (-0.95 + (1.9 * i) / 40) * 1; // radians from the back centre
    railPts.push(new THREE.Vector3(r * Math.sin(th), 0.838, -r * Math.cos(th)));
  }
  const rail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railPts), 64, 0.011, 14), m.frame);
  rail.castShadow = true;
  g.add(rail);
  g.add(ball(railPts[0], 0.011, m.frame));
  g.add(ball(railPts[railPts.length - 1], 0.011, m.frame));

  // ---- footrest: thin steel rods with corner braces ----
  const fh = 0.26;
  const C = {
    fl: legAt(-1, 1, fh),
    fr: legAt(1, 1, fh),
    bl: legAt(-1, -1, fh),
    br: legAt(1, -1, fh),
  };
  const rod = (p: THREE.Vector3, q: THREE.Vector3) => {
    g.add(limb(p, q, 0.0055, 0.0055, m.steel, 10));
  };
  rod(C.fl, C.fr);
  rod(C.bl, C.br);
  rod(C.fl, C.bl);
  rod(C.fr, C.br);
  const brace = (c: THREE.Vector3, toA: THREE.Vector3, toB: THREE.Vector3) => {
    const a = c.clone().lerp(toA, 0.3);
    const bb = c.clone().lerp(toB, 0.3);
    rod(a, bb);
  };
  brace(C.fl, C.fr, C.bl);
  brace(C.fr, C.fl, C.br);
  brace(C.bl, C.br, C.fl);
  brace(C.br, C.bl, C.fr);

  return g;
}

export function createBarStoolMaterials() {
  const suedeBump = makeSuedeTexture();
  const terracotta = new THREE.MeshPhysicalMaterial({
    color: "#b8633f",
    roughness: 0.95,
    bumpMap: suedeBump,
    bumpScale: 0.5,
    sheen: 0.6,
    sheenColor: new THREE.Color("#e8a07c"),
    sheenRoughness: 0.6,
  });
  const charcoal = new THREE.MeshPhysicalMaterial({
    color: "#47423f",
    roughness: 0.95,
    bumpMap: suedeBump,
    bumpScale: 0.5,
    sheen: 0.6,
    sheenColor: new THREE.Color("#8a827c"),
    sheenRoughness: 0.6,
  });
  const frameA = new THREE.MeshStandardMaterial({ color: "#6d5646", roughness: 0.5, metalness: 0.25 });
  const frameB = new THREE.MeshStandardMaterial({ color: "#54483f", roughness: 0.5, metalness: 0.25 });
  const steel = new THREE.MeshStandardMaterial({ color: "#a39b8f", roughness: 0.3, metalness: 0.9 });
  return {
    suedeBump,
    terracotta: { fabric: terracotta, frame: frameA, steel },
    charcoal: { fabric: charcoal, frame: frameB, steel },
    materials: [terracotta, charcoal, frameA, frameB, steel],
  };
}

/* ---------- component ---------- */
export default function BarStools() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current!;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#cdbfa6");

    const camera = new THREE.PerspectiveCamera(32, mount.clientWidth / mount.clientHeight, 0.1, 60);
    camera.position.set(0.3, 1.25, 3.3);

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
    const sun = new THREE.DirectionalLight(0xffe3b8, 2.4);
    sun.position.set(-3.5, 3.2, 3.2);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.radius = 5;
    Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, far: 20 });
    scene.add(sun);

    // Materials
    const { suedeBump, terracotta, charcoal, materials } = createBarStoolMaterials();

    // Stools
    const s1 = buildOriginalBarStool(terracotta);
    s1.position.set(-0.35, 0, 0.35);
    s1.rotation.y = Math.PI + 0.3; // back toward the camera
    scene.add(s1);

    const s2 = buildOriginalBarStool(charcoal);
    s2.position.set(0.7, 0, -0.45);
    s2.rotation.y = Math.PI + 0.12;
    scene.add(s2);

    // Floor
    const floorTex = makeFloorTexture();
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 16),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.55 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Fluted green wall: instanced tubes along a curved arc
    const COUNT = 150;
    const wallR = 3.2;
    const wallH = 2.8;
    const tubeGeo = new THREE.CylinderGeometry(0.027, 0.027, wallH, 14);
    const tubeMat = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.38, metalness: 0.05 });
    const wall = new THREE.InstancedMesh(tubeGeo, tubeMat, COUNT);
    const rand = mulberry32(55);
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    for (let i = 0; i < COUNT; i++) {
      const phi = -0.95 + (1.9 * i) / (COUNT - 1);
      dummy.position.set(wallR * Math.sin(phi) + 0.2, wallH / 2, 1.0 - wallR * Math.cos(phi));
      dummy.updateMatrix();
      wall.setMatrixAt(i, dummy.matrix);
      const v = 0.85 + rand() * 0.3;
      col.setRGB(0.36 * v, 0.47 * v, 0.28 * v);
      wall.setColorAt(i, col);
    }
    wall.instanceColor!.needsUpdate = true;
    wall.castShadow = wall.receiveShadow = true;
    scene.add(wall);

    // dark curved rail along the wall base, like the photo
    const railPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 60; i++) {
      const phi = -0.95 + (1.9 * i) / 60;
      railPts.push(new THREE.Vector3((wallR - 0.12) * Math.sin(phi) + 0.2, 0.3, 1.0 - (wallR - 0.12) * Math.cos(phi)));
    }
    const wallRail = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railPts), 120, 0.018, 10),
      new THREE.MeshStandardMaterial({ color: "#1c1a18", roughness: 0.5, metalness: 0.4 })
    );
    wallRail.castShadow = true;
    scene.add(wallRail);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0.15, 0.55, 0);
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
      [...materials, tubeMat].forEach((mt) => mt.dispose());
      suedeBump.dispose();
      floorTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} style={{ width: "100%", height: "100%" }} />;
}
