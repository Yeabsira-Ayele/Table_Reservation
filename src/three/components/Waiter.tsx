"use client";

// components/Waiter.tsx  ->  put it in sofa-app/components/Waiter.tsx
// Procedural 3D waitress: white shirt, black vest + bow tie, pencil skirt, tights, heels, serving tray.
// Walks with a real gait (legs, knees, arms, ponytail), wanders between waypoints, and can be sent anywhere.
//
// Exports:
//   createWaiterMaterials()  -> shared materials (create once, reuse for every waiter)
//   buildWaiter(mats)        -> { group, update(dt, speed), dispose() }   (a single waiter model + walk animation)
//   WaiterAgent              -> wander / goTo / leave logic around one waiter
//   default <WaiterDemo count={n} />  -> demo scene. Click the floor to send the first waiter there.
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/* ---------- deterministic random ---------- */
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
function makeFabricTexture() {
  const rand = mulberry32(11);
  const S = 128;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;
  g.fillStyle = "#808080";
  g.fillRect(0, 0, S, S);
  for (let i = 0; i < S; i += 2) {
    const v = 110 + rand() * 70;
    g.fillStyle = `rgba(${v},${v},${v},0.8)`;
    g.fillRect(i, 0, 1, S);
    const w = 110 + rand() * 70;
    g.fillStyle = `rgba(${w},${w},${w},0.5)`;
    g.fillRect(0, i, S, 1);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(6, 6);
  return t;
}

/* ---------- materials (share them between all waiters) ---------- */
export function createWaiterMaterials() {
  const fabric = makeFabricTexture();
  const skin = new THREE.MeshStandardMaterial({ color: "#f0d0b8", roughness: 0.55 });
  const shirt = new THREE.MeshStandardMaterial({
    color: "#f4f4f2",
    roughness: 0.7,
    bumpMap: fabric,
    bumpScale: 0.25,
    side: THREE.DoubleSide,
  });
  const vest = new THREE.MeshStandardMaterial({
    color: "#141414",
    roughness: 0.62,
    bumpMap: fabric,
    bumpScale: 0.4,
    side: THREE.DoubleSide,
  });
  const skirt = new THREE.MeshStandardMaterial({
    color: "#161616",
    roughness: 0.7,
    bumpMap: fabric,
    bumpScale: 0.4,
    side: THREE.DoubleSide,
  });
  const tights = new THREE.MeshPhysicalMaterial({
    color: "#1f1a18",
    roughness: 0.42,
    sheen: 1,
    sheenColor: new THREE.Color("#4a3f3a"),
    sheenRoughness: 0.5,
  });
  const shoe = new THREE.MeshPhysicalMaterial({
    color: "#0a0a0a",
    roughness: 0.2,
    clearcoat: 1,
    clearcoatRoughness: 0.15,
  });
  const hair = new THREE.MeshStandardMaterial({ color: "#2b1e18", roughness: 0.35, side: THREE.DoubleSide });
  const band = new THREE.MeshStandardMaterial({ color: "#0c0c0c", roughness: 0.5 });
  const sclera = new THREE.MeshStandardMaterial({ color: "#f7f4f0", roughness: 0.3 });
  const iris = new THREE.MeshStandardMaterial({ color: "#5a3a22", roughness: 0.25 });
  const tray = new THREE.MeshStandardMaterial({
    color: "#121212",
    roughness: 0.45,
    metalness: 0.15,
    side: THREE.DoubleSide,
  });
  const eye = new THREE.MeshStandardMaterial({ color: "#120d0b", roughness: 0.2 });
  const brow = new THREE.MeshStandardMaterial({ color: "#3a2a20", roughness: 0.6 });
  const lip = new THREE.MeshStandardMaterial({ color: "#c98275", roughness: 0.4 });
  const mats = { skin, shirt, vest, skirt, tights, shoe, hair, band, sclera, iris, tray, eye, brow, lip };
  return {
    ...mats,
    dispose() {
      Object.values(mats).forEach((m) => m.dispose());
      fabric.dispose();
    },
  };
}
export type WaiterMaterials = ReturnType<typeof createWaiterMaterials>;

/* ---------- geometry helpers ---------- */
function shadow<T extends THREE.Mesh>(m: T) {
  m.castShadow = m.receiveShadow = true;
  return m;
}

function add(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  x = 0,
  y = 0,
  z = 0
) {
  const mesh = shadow(new THREE.Mesh(geo, mat));
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

/** Leg: hip -> knee -> ankle(shoe). Hip pivot at y = 0.9, shoe sole at y = 0. */
function buildLeg(m: WaiterMaterials, side: number) {
  const hip = new THREE.Group();
  hip.position.set(side * 0.08, 0.9, 0);
  add(hip, new THREE.CylinderGeometry(0.062, 0.046, 0.42, 24), m.tights, 0, -0.21, 0);

  const knee = new THREE.Group();
  knee.position.y = -0.42;
  hip.add(knee);
  add(knee, new THREE.SphereGeometry(0.046, 16, 12), m.tights);
  add(knee, new THREE.CylinderGeometry(0.046, 0.03, 0.39, 24), m.tights, 0, -0.195, 0);

  const ankle = new THREE.Group();
  ankle.position.y = -0.39;
  knee.add(ankle);
  add(ankle, new THREE.SphereGeometry(0.031, 14, 10), m.tights);
  // pointed shoe
  const toe = add(ankle, new THREE.SphereGeometry(1, 20, 14), m.shoe, 0, -0.062, 0.05);
  toe.scale.set(0.034, 0.028, 0.1);
  // stiletto heel
  add(ankle, new THREE.CylinderGeometry(0.016, 0.009, 0.08, 14), m.shoe, 0, -0.05, -0.03);

  return { hip, knee, ankle };
}

/** Arm: shoulder -> elbow -> hand, white sleeve. */
function buildArm(m: WaiterMaterials, side: number) {
  const shoulder = new THREE.Group();
  shoulder.position.set(side * 0.185, 1.37, 0);
  add(shoulder, new THREE.SphereGeometry(0.042, 20, 16), m.shirt);
  add(shoulder, new THREE.CapsuleGeometry(0.036, 0.2, 6, 16), m.shirt, 0, -0.14, 0);

  const elbow = new THREE.Group();
  elbow.position.y = -0.28;
  shoulder.add(elbow);
  add(elbow, new THREE.SphereGeometry(0.034, 16, 12), m.shirt);
  add(elbow, new THREE.CapsuleGeometry(0.03, 0.19, 6, 16), m.shirt, 0, -0.125, 0);
  add(elbow, new THREE.CylinderGeometry(0.034, 0.034, 0.03, 20), m.shirt, 0, -0.245, 0); // cuff
  const hand = add(elbow, new THREE.SphereGeometry(1, 16, 12), m.skin, 0, -0.29, 0);
  hand.scale.set(0.033, 0.045, 0.02);

  return { shoulder, elbow };
}

/* ---------- the waiter ---------- */
export function buildWaiter(m: WaiterMaterials) {
  const root = new THREE.Group(); // move / rotate THIS to place the waiter (faces +z)
  const body = new THREE.Group(); // bobs + sways while walking
  root.add(body);

  /* legs */
  const legL = buildLeg(m, 1);
  const legR = buildLeg(m, -1);
  body.add(legL.hip, legR.hip);

  /* pencil skirt */
  const sk = [
    [0.001, 0.99],
    [0.125, 0.99],
    [0.15, 0.95],
    [0.165, 0.85],
    [0.158, 0.72],
    [0.135, 0.56],
    [0.133, 0.55],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const skirt = add(body, new THREE.LatheGeometry(sk, 48), m.skirt);
  skirt.scale.z = 0.78;

  /* torso: shirt + open-front vest (squashed front to back) */
  const torso = new THREE.Group();
  torso.scale.z = 0.72;
  body.add(torso);
  add(torso, new THREE.CylinderGeometry(0.16, 0.12, 0.46, 40, 1, true), m.shirt, 0, 1.19, 0);
  add(torso, new THREE.CylinderGeometry(0.166, 0.126, 0.42, 40, 1, true), m.vest, 0, 1.2, 0);
  // bottom + top caps hidden inside skirt / collar
  add(torso, new THREE.CircleGeometry(0.16, 32).rotateX(-Math.PI / 2), m.shirt, 0, 1.42, 0);

  // white V of the shirt on the chest
  const vShape = new THREE.Shape();
  vShape.moveTo(-0.062, 0);
  vShape.lineTo(0.062, 0);
  vShape.lineTo(0, -0.2);
  vShape.closePath();
  const vPlane = new THREE.Mesh(
    new THREE.ShapeGeometry(vShape),
    new THREE.MeshStandardMaterial({ color: "#f6f6f4", roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2 })
  );
  vPlane.position.set(0, 1.41, 0.124);
  vPlane.rotation.x = -0.13; // follow the slope of the vest
  body.add(vPlane);

  // vest buttons
  const rAt = (y: number) => 0.126 + ((0.166 - 0.126) * (y - 0.99)) / 0.42;
  for (const y of [1.2, 1.14, 1.08, 1.02]) {
    const b = add(body, new THREE.SphereGeometry(0.0085, 12, 10), m.shoe, 0, y, rAt(y) * 0.72 + 0.004);
    b.scale.z = 0.5;
  }

  /* neck, collar, bow tie */
  add(body, new THREE.CylinderGeometry(0.038, 0.042, 0.1, 20), m.skin, 0, 1.465, 0);
  add(body, new THREE.CylinderGeometry(0.05, 0.062, 0.03, 24, 1, true), m.shirt, 0, 1.435, 0);
  const bow = new THREE.Group();
  bow.position.set(0, 1.4, 0.128);
  body.add(bow);
  for (const s of [-1, 1]) {
    const wing = add(bow, new THREE.ConeGeometry(0.03, 0.05, 4), m.shoe, s * 0.03, 0, 0);
    wing.rotation.z = -s * Math.PI / 2;
    wing.scale.z = 0.5;
  }
  add(bow, new THREE.BoxGeometry(0.014, 0.018, 0.014), m.shoe);

  /* head */
  const A = 0.092,
    B = 0.115,
    C = 0.1; // head ellipsoid half-axes
  const faceZ = (x: number, y: number) => C * Math.sqrt(Math.max(0, 1 - (x / A) ** 2 - (y / B) ** 2));
  const head = new THREE.Group();
  head.position.y = 1.585;
  body.add(head);
  add(head, new THREE.SphereGeometry(1, 40, 28), m.skin).scale.set(A, B, C);
  for (const s of [-1, 1]) {
    const ex = s * 0.036;
    const ey = 0.014;
    const ez = faceZ(ex, ey);
    // almond eye: white, brown iris, pupil, dark upper lid line
    const sclera = add(head, new THREE.SphereGeometry(1, 16, 12), m.sclera, ex, ey, ez - 0.001);
    sclera.scale.set(0.0145, 0.0088, 0.006);
    const iris = add(head, new THREE.SphereGeometry(1, 16, 12), m.iris, ex, ey, ez + 0.0025);
    iris.scale.set(0.0072, 0.0072, 0.0035);
    const pupil = add(head, new THREE.SphereGeometry(1, 12, 10), m.eye, ex, ey, ez + 0.0045);
    pupil.scale.set(0.0036, 0.0036, 0.002);
    const lid = add(head, new THREE.TorusGeometry(1, 0.1, 6, 20, Math.PI), m.eye, ex, ey - 0.001, ez + 0.0035);
    lid.scale.set(0.0148, 0.0095, 0.004);
    // thin, softly arched brow, outer end a little lower
    const bx = s * 0.039;
    const brow = add(head, new THREE.BoxGeometry(0.034, 0.0034, 0.004), m.brow, bx, 0.043, faceZ(bx, 0.043) + 0.0005);
    brow.rotation.z = -s * 0.16;
  }
  // nose
  add(head, new THREE.SphereGeometry(0.0095, 12, 10), m.skin, 0, -0.014, faceZ(0, -0.014) + 0.005).scale.set(0.9, 1.15, 1);
  // closed, gentle smile
  const lipY = -0.05;
  const lipZ = faceZ(0, lipY);
  add(head, new THREE.SphereGeometry(1, 14, 10), m.lip, 0, lipY + 0.002, lipZ).scale.set(0.019, 0.0045, 0.008);
  add(head, new THREE.SphereGeometry(1, 14, 10), m.lip, 0, lipY - 0.003, lipZ - 0.0005).scale.set(0.017, 0.0055, 0.008);
  const smile = add(head, new THREE.TorusGeometry(0.035, 0.0013, 6, 20, Math.PI * 0.39), m.lip, 0, lipY + 0.035, lipZ - 0.0015);
  smile.rotation.z = -Math.PI / 2 - (Math.PI * 0.39) / 2;
  // soft chin
  add(head, new THREE.SphereGeometry(0.03, 16, 12), m.skin, 0, -0.088, 0.045).scale.set(1.1, 0.8, 0.9);

  // thin black headband over the crown, hair pulled back
  const hb = add(head, new THREE.TorusGeometry(1, 0.08, 8, 64, Math.PI), m.band, 0, 0, -0.03);
  hb.scale.set(0.108, 0.128, 0.108);
  hb.rotation.x = -0.45;

  // hair: cap tilted back (forehead stays free) + ponytail
  const cap = add(
    head,
    new THREE.SphereGeometry(1, 40, 28, 0, Math.PI * 2, 0, Math.PI * 0.58),
    m.hair,
    0,
    0.004,
    -0.004
  );
  cap.scale.set(A * 1.12, B * 1.12, C * 1.12);
  cap.rotation.x = -0.75;

  const pony = new THREE.Group();
  pony.position.set(0, 1.6, -0.095);
  pony.rotation.x = 0.3;
  body.add(pony);
  add(pony, new THREE.CapsuleGeometry(0.03, 0.2, 6, 14), m.hair, 0, -0.13, 0);

  /* arms: right arm (-x) swings, left arm (+x) holds the tray */
  const armFree = buildArm(m, -1);
  const armTray = buildArm(m, 1);
  body.add(armFree.shoulder, armTray.shoulder);
  armFree.shoulder.rotation.z = -0.07;
  armTray.shoulder.rotation.z = 0.1;

  const tray = new THREE.Group();
  tray.position.set(0.235, 1.135, 0.42);
  body.add(tray);
  const trayProfile = [
    [0, 0],
    [0.185, 0],
    [0.2, 0.016],
    [0.2, 0.021],
    [0.195, 0.021],
    [0.18, 0.006],
    [0, 0.006],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  add(tray, new THREE.LatheGeometry(trayProfile, 48), m.tray);

  /* ---------- walk animation ---------- */
  let phase = 0;
  let walk = 0; // 0 = standing, 1 = full walk (eased)
  let t = 0;

  /** dt in seconds, speed in m/s (0 = stand still). */
  function update(dt: number, speed: number) {
    t += dt;
    walk += ((speed > 0.01 ? 1 : 0) - walk) * Math.min(1, dt * 6);
    phase += dt * 5.3 * speed;
    const s = Math.sin(phase);
    const c = Math.cos(phase);
    const amp = 0.34 * walk;

    legL.hip.rotation.x = s * amp;
    legR.hip.rotation.x = -s * amp;
    legL.knee.rotation.x = Math.max(0, -c) * 0.7 * walk;
    legR.knee.rotation.x = Math.max(0, c) * 0.7 * walk;
    for (const L of [legL, legR]) L.ankle.rotation.x = -(L.hip.rotation.x + L.knee.rotation.x) * 0.7;

    // free arm swings against its own-side leg
    armFree.shoulder.rotation.x = -legR.hip.rotation.x * 1.1;
    armFree.elbow.rotation.x = -0.2 - Math.abs(armFree.shoulder.rotation.x) * 0.4;
    // tray arm stays up, just a little life
    armTray.shoulder.rotation.x = -0.35 + s * 0.02 * walk;
    armTray.elbow.rotation.x = -1.2 + Math.sin(t * 1.4) * 0.012;
    tray.rotation.z = Math.sin(phase * 2) * 0.012 * walk;
    tray.rotation.x = Math.cos(phase * 2) * 0.012 * walk;

    // body: bob, twist, breathing
    body.position.y = (Math.abs(c) - 1) * 0.05 * walk + Math.sin(t * 1.7) * 0.002 * (1 - walk);
    body.rotation.y = s * 0.07 * walk;
    body.rotation.z = s * 0.015 * walk;

    // ponytail swings
    pony.rotation.x = 0.3 + Math.sin(phase + 0.9) * 0.14 * walk + Math.sin(t * 1.2) * 0.02;
    pony.rotation.z = Math.sin(phase * 0.5) * 0.08 * walk;
  }

  function dispose() {
    root.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.geometry.dispose();
        // the V plane owns its material (the rest are shared)
        if (o === vPlane) (o.material as THREE.Material).dispose();
      }
    });
  }

  update(0, 0);
  return { group: root, update, dispose };
}
export type WaiterRig = ReturnType<typeof buildWaiter>;

/* ---------- agent: wanders between waypoints, can be sent anywhere, can leave ---------- */
export class WaiterAgent {
  target: THREE.Vector3 | null = null;
  pause = 0;
  leaving = false;
  private patrolIndex = 0;
  private targetWaypointIndex = 0;

  constructor(
    public rig: WaiterRig,
    public waypoints: THREE.Vector3[],
    public speed = 0.9 + Math.random() * 0.3,
    public behavior: "wander" | "patrol" = "wander",
    public waypointPauses: readonly number[] = [],
  ) {}

  /** Walk to a point (x/z used), then keep wandering. */
  goTo(p: THREE.Vector3) {
    this.target = new THREE.Vector3(p.x, 0, p.z);
    this.pause = 0;
  }

  /** Walk to `exit` and report done (update() returns true) so you can remove it. */
  leave(exit: THREE.Vector3) {
    this.leaving = true;
    this.goTo(exit);
  }

  /** Returns true once a leaving waiter has reached the exit. */
  update(dt: number) {
    const g = this.rig.group;
    if (this.waypoints.length === 0) {
      this.rig.update(dt, 0);
      return false;
    }
    if (this.pause > 0) {
      this.pause -= dt;
      this.rig.update(dt, 0);
      return false;
    }
    if (!this.target) {
      this.targetWaypointIndex = this.behavior === "patrol"
        ? this.patrolIndex
        : (Math.random() * this.waypoints.length) | 0;
      this.target = this.waypoints[this.targetWaypointIndex]!.clone();
    }

    const dx = this.target.x - g.position.x;
    const dz = this.target.z - g.position.z;
    const dist = Math.hypot(dx, dz);

    if (dist < 0.06) {
      this.target = null;
      if (this.leaving) return true;
      if (this.behavior === "patrol") {
        this.pause = this.waypointPauses[this.targetWaypointIndex] ?? 0;
        this.patrolIndex = (this.targetWaypointIndex + 1) % this.waypoints.length;
      } else {
        this.pause = 1.5 + Math.random() * 2.5; // "serving" a table
      }
      this.rig.update(dt, 0);
      return false;
    }

    // turn toward the target, walk slowly while still turning
    const want = Math.atan2(dx, dz);
    let d = want - g.rotation.y;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    g.rotation.y += d * Math.min(1, dt * 8);
    const facing = Math.abs(d) < 1.0 ? 1 : 0.15;

    const step = Math.min(dist, this.speed * facing * dt);
    g.position.x += (dx / dist) * step;
    g.position.z += (dz / dist) * step;
    this.rig.update(dt, this.speed * facing);
    return false;
  }
}

/* ---------- demo component ---------- */
export default function WaiterDemo({ count = 1 }: { count?: number }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<{ setCount: (n: number) => void } | null>(null);
  const countRef = useRef(count);
  countRef.current = count;

  useEffect(() => {
    const mount = mountRef.current!;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#f6f6f4");

    const camera = new THREE.PerspectiveCamera(35, mount.clientWidth / mount.clientHeight, 0.1, 80);
    camera.position.set(0, 2.6, 6.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    mount.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.7;
    const key = new THREE.DirectionalLight(0xffffff, 1.3);
    key.position.set(2.5, 5, 3.5);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.radius = 6;
    Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 });
    scene.add(key);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 8),
      new THREE.MeshStandardMaterial({ color: "#ebe8e1", roughness: 0.9 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.9, 0);
    controls.enableDamping = true;
    controls.minDistance = 1.5;
    controls.maxDistance = 14;
    controls.maxPolarAngle = Math.PI / 2 - 0.02;

    /* waiters */
    const mats = createWaiterMaterials();
    const waypoints = [
      new THREE.Vector3(-3, 0, -2.2),
      new THREE.Vector3(3, 0, -2.2),
      new THREE.Vector3(-3, 0, 2.2),
      new THREE.Vector3(3, 0, 2.2),
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(-1.5, 0, 0.8),
      new THREE.Vector3(1.5, 0, -0.8),
    ];
    const spawn = new THREE.Vector3(0, 0, -3.4); // kitchen door
    const agents: WaiterAgent[] = [];

    const addWaiter = () => {
      const rig = buildWaiter(mats);
      rig.group.position.copy(spawn);
      rig.group.rotation.y = 0;
      scene.add(rig.group);
      agents.push(new WaiterAgent(rig, waypoints));
    };

    const setCount = (n: number) => {
      let active = agents.filter((a) => !a.leaving);
      while (active.length < n) {
        addWaiter();
        active = agents.filter((a) => !a.leaving);
      }
      while (active.length > n) {
        active.pop()!.leave(spawn); // walks back to the door, then disappears
      }
    };
    apiRef.current = { setCount };
    setCount(countRef.current);

    /* click the floor -> first waiter walks there */
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let down = { x: 0, y: 0 };
    const onDown = (e: PointerEvent) => {
      down = { x: e.clientX, y: e.clientY };
    };
    const onUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) return; // it was an orbit drag
      const r = renderer.domElement.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObject(ground)[0];
      if (hit) agents.find((a) => !a.leaving)?.goTo(hit.point);
    };
    renderer.domElement.addEventListener("pointerdown", onDown);
    renderer.domElement.addEventListener("pointerup", onUp);

    const ro = new ResizeObserver(() => {
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    });
    ro.observe(mount);

    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      for (let i = agents.length - 1; i >= 0; i--) {
        if (agents[i].update(dt)) {
          scene.remove(agents[i].rig.group);
          agents[i].rig.dispose();
          agents.splice(i, 1);
        }
      }
      // keep waiters from walking through each other
      for (let i = 0; i < agents.length; i++) {
        for (let j = i + 1; j < agents.length; j++) {
          const a = agents[i].rig.group.position;
          const b = agents[j].rig.group.position;
          const d = Math.hypot(a.x - b.x, a.z - b.z);
          if (d > 0.001 && d < 0.55) {
            const push = (0.55 - d) / 2;
            const nx = (a.x - b.x) / d;
            const nz = (a.z - b.z) / d;
            a.x += nx * push;
            a.z += nz * push;
            b.x -= nx * push;
            b.z -= nz * push;
          }
        }
      }

      controls.update();
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      apiRef.current = null;
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onDown);
      renderer.domElement.removeEventListener("pointerup", onUp);
      controls.dispose();
      agents.forEach((a) => a.rig.dispose());
      ground.geometry.dispose();
      (ground.material as THREE.Material).dispose();
      mats.dispose();
      pmrem.dispose();
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  // admin panel changes the number of waiters -> update live, no scene rebuild
  useEffect(() => {
    apiRef.current?.setCount(count);
  }, [count]);

  return <div ref={mountRef} style={{ width: "100%", height: "100vh" }} />;
}