"use client";

// sofa-app/components/OpenKitchen.tsx
// Open-kitchen restaurant: fluted oak bar with dark stone top + warm underglow, cane-back bar stools,
// green-tiled cooking line, steel hood, chalkboard menu, slatted oak wall, big windows, animated flambé flame.
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/* ================================================================== */
/* helpers                                                             */
/* ================================================================== */
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number], srgb = true) {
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
function limb(a: THREE.Vector3, b: THREE.Vector3, r1: number, r2: number, mat: THREE.Material) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, a.distanceTo(b), 14, 1), mat);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize());
  m.castShadow = true;
  return m;
}
function box(w: number, h: number, d: number, mat: THREE.Material, x: number, y: number, z: number, shadow = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = shadow;
  m.receiveShadow = true;
  return m;
}
function cyl(rt: number, rb: number, h: number, mat: THREE.Material, x: number, y: number, z: number, seg = 24) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
const sgnPow = (v: number, e: number) => Math.sign(v) * Math.pow(Math.abs(v), e);

/** rounded rail swept along points */
function sweepBand(pts: THREE.Vector3[], outs: THREE.Vector3[], w: number, h: number, tilt: number, mat: THREE.Material) {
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
const texWood = (base: string, dark: string, seed: number, rep: [number, number] = [1, 1]) =>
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

function texCane(rx: number, ry: number) {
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
/* bar stool (front = +z)                                              */
/* ================================================================== */
type StoolMats = { wood: THREE.Material; fabric: THREE.Material; cane: THREE.Material };

function buildStool(m: StoolMats) {
  const g = new THREE.Group();
  const SEAT = 0.76;
  const R = 0.235,
    SPAN = 1.85,
    lowY = 0.985;
  const arcPt = (th: number, f: number, y: number) => new THREE.Vector3(R * f * Math.sin(th), y, -R * f * Math.cos(th));
  const topY = (t: number) => 1.12 - 0.075 * Math.pow(Math.abs(t), 1.4);

  // seat cushion (round, rounded edge) + wooden ring under it
  const p = new THREE.Path();
  p.moveTo(0, 0);
  p.lineTo(0.205, 0);
  p.quadraticCurveTo(0.225, 0, 0.225, 0.02);
  p.lineTo(0.225, 0.045);
  p.quadraticCurveTo(0.225, 0.065, 0.2, 0.066);
  p.quadraticCurveTo(0.1, 0.072, 0, 0.072);
  const seat = new THREE.Mesh(new THREE.LatheGeometry(p.getPoints(10), 48), m.fabric);
  seat.position.y = SEAT - 0.072;
  seat.castShadow = true;
  g.add(seat);
  g.add(cyl(0.2, 0.2, 0.05, m.wood, 0, SEAT - 0.1, 0, 40));

  // legs
  const leg = (sx: number, front: boolean) => {
    const F = new THREE.Vector3(sx * 0.29, 0, front ? 0.27 : -0.27);
    const T = front ? new THREE.Vector3(sx * 0.17, SEAT - 0.08, 0.15) : arcPt(sx * 1.05, 0.95, lowY);
    g.add(limb(F, T, 0.012, front ? 0.019 : 0.017, m.wood));
    return (y: number) => F.clone().lerp(T, y / T.y);
  };
  const FL = leg(-1, true),
    FR = leg(1, true),
    RL = leg(-1, false),
    RR = leg(1, false);
  const fy = 0.3;
  for (const [a, b] of [
    [FL, FR],
    [RL, RR],
    [FL, RL],
    [FR, RR],
  ] as [(y: number) => THREE.Vector3, (y: number) => THREE.Vector3][])
    g.add(limb(a(fy), b(fy), 0.011, 0.011, m.wood));

  // wrap-around back: lower rail, top rail, cane panel between them
  const N = 80;
  const lo: THREE.Vector3[] = [],
    hi: THREE.Vector3[] = [],
    outs: THREE.Vector3[] = [];
  for (let i = 0; i <= N; i++) {
    const t = (i / N) * 2 - 1;
    const th = t * SPAN;
    lo.push(arcPt(th, 0.95, lowY));
    hi.push(arcPt(th, 1.12, topY(t)));
    outs.push(new THREE.Vector3(Math.sin(th), 0, -Math.cos(th)));
  }
  g.add(sweepBand(lo, outs, 0.045, 0.045, 0, m.wood));
  g.add(sweepBand(hi, outs, 0.036, 0.045, -0.35, m.wood));

  const pos: number[] = [],
    uv: number[] = [],
    idx: number[] = [];
  const NC = 80;
  for (let i = 0; i <= NC; i++) {
    const t = ((i / NC) * 2 - 1) * 0.985;
    const th = t * SPAN;
    const a = arcPt(th, 0.95, lowY + 0.02);
    const b = arcPt(th, 1.12, topY(t) - 0.015);
    for (let j = 0; j <= 1; j++) {
      const q = a.clone().lerp(b, j);
      pos.push(q.x, q.y, q.z);
      uv.push(i / NC, j);
    }
  }
  for (let i = 0; i < NC; i++) {
    const a = i * 2,
      c = a + 2;
    idx.push(a, c, a + 1, c, c + 1, a + 1);
  }
  const cg = new THREE.BufferGeometry();
  cg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  cg.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  cg.setIndex(idx);
  cg.computeVertexNormals();
  g.add(new THREE.Mesh(cg, m.cane));
  return g;
}

/* ================================================================== */
/* component                                                           */
/* ================================================================== */
export default function OpenKitchen() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current!;
    const disposables: { dispose: () => void }[] = [];
    const keep = <T extends { dispose: () => void }>(o: T) => (disposables.push(o), o);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#e8dfd0");

    const camera = new THREE.PerspectiveCamera(48, mount.clientWidth / mount.clientHeight, 0.1, 80);
    camera.position.set(4.6, 1.5, 4.6);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    mount.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.35;

    /* ---------- lights ---------- */
    const sun = new THREE.DirectionalLight(0xffd9a0, 2.2);
    sun.position.set(-9, 5, 3);
    sun.target.position.set(0, 0.5, 0);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.radius = 5;
    sun.shadow.bias = -0.0005;
    Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 6, bottom: -6, far: 30 });
    scene.add(sun, sun.target);

    const warm = (x: number, y: number, z: number, i: number, d: number) => {
      const l = new THREE.PointLight(0xffb867, i, d, 1.6);
      l.position.set(x, y, z);
      scene.add(l);
      return l;
    };
    [-2.4, -0.8, 0.8, 2.4].forEach((x) => warm(x, 0.85, 1.25, 3.2, 3.2)); // bar underglow on the slats/floor
    warm(-0.5, 2.9, 0.4, 5, 7); // over the bar
    warm(1.8, 2.0, -1.2, 5, 5); // kitchen
    const flameLight = warm(1.2, 1.4, -0.2, 8, 5);
    flameLight.color.set(0xff8a2a);

    /* ---------- materials ---------- */
    const creamTex = keep(canvasTex(8, 8, (g) => { g.fillStyle = "#e9e1d3"; g.fillRect(0, 0, 8, 8); }));
    const wallMat = keep(new THREE.MeshStandardMaterial({ map: creamTex, roughness: 0.95 }));
    const ceilMat = keep(new THREE.MeshStandardMaterial({ color: "#efe7d8", roughness: 0.95 }));

    const floorTex = keep(
      canvasTex(256, 256, (g) => {
        const r = rng(2);
        g.fillStyle = "#d6cdbd";
        g.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 2500; i++) {
          g.fillStyle = `rgba(${150 + r() * 70},${140 + r() * 60},${120 + r() * 50},0.18)`;
          g.fillRect(r() * 256, r() * 256, 2, 2);
        }
        g.strokeStyle = "rgba(120,110,95,0.6)";
        g.lineWidth = 3;
        g.strokeRect(0, 0, 256, 256);
      }, [16, 12])
    );
    const floorMat = keep(new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.55 }));

    const stoneTex = keep(
      canvasTex(512, 256, (g) => {
        const r = rng(6);
        g.fillStyle = "#1c1c1f";
        g.fillRect(0, 0, 512, 256);
        for (let i = 0; i < 4500; i++) {
          const v = 40 + r() * 90;
          g.fillStyle = `rgba(${v},${v},${v + 4},${0.15 + r() * 0.3})`;
          g.fillRect(r() * 512, r() * 256, 1 + r() * 2, 1 + r() * 2);
        }
      }, [3, 1])
    );
    const stone = keep(new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.35, metalness: 0.1 }));

    const oakBar = keep(new THREE.MeshStandardMaterial({ map: keep(texWood("#b98150", "110,65,30", 3)), roughness: 0.55 }));
    const oakDark = keep(new THREE.MeshStandardMaterial({ map: keep(texWood("#a8703f", "90,50,20", 4, [2, 2])), roughness: 0.5 }));
    const chairWood = keep(new THREE.MeshStandardMaterial({ map: keep(texWood("#a05a2c", "80,35,12", 8)), roughness: 0.45 }));
    const steel = keep(new THREE.MeshStandardMaterial({ color: "#b9bdc0", roughness: 0.32, metalness: 0.85 }));
    const steelDark = keep(new THREE.MeshStandardMaterial({ color: "#6b6f73", roughness: 0.4, metalness: 0.85 }));
    const black = keep(new THREE.MeshStandardMaterial({ color: "#161617", roughness: 0.5, metalness: 0.3 }));
    const white = keep(new THREE.MeshStandardMaterial({ color: "#f2efe8", roughness: 0.3 }));
    const glassMat = keep(
      new THREE.MeshPhysicalMaterial({ color: "#ffffff", transparent: true, opacity: 0.22, roughness: 0.05, envMapIntensity: 1.5, depthWrite: false })
    );
    const leaf = keep(new THREE.MeshStandardMaterial({ color: "#4a7a3a", roughness: 0.8 }));
    const glowMat = keep(new THREE.MeshBasicMaterial({ color: "#ffd9a0", toneMapped: false }));
    const ledMat = keep(new THREE.MeshBasicMaterial({ color: "#ffb867", toneMapped: false }));

    const green = keep(new THREE.MeshStandardMaterial({ color: "#7c9576", roughness: 0.55 }));
    const caneT = texCane(11, 1.5);
    keep(caneT.map);
    keep(caneT.alpha);
    const caneMat = keep(
      new THREE.MeshStandardMaterial({ map: caneT.map, alphaMap: caneT.alpha, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.6 })
    );

    /* ---------- room shell ---------- */
    const X0 = -6,
      X1 = 6.5,
      Z0 = -3.4,
      Z1 = 6,
      H = 3.6;
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Z1 - Z0), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set((X0 + X1) / 2, 0, (Z0 + Z1) / 2);
    floor.receiveShadow = true;
    scene.add(floor);

    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Z1 - Z0), ceilMat);
    ceil.rotation.x = Math.PI / 2;
    ceil.position.set((X0 + X1) / 2, H, (Z0 + Z1) / 2);
    scene.add(ceil);

    const back = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, H), wallMat);
    back.position.set((X0 + X1) / 2, H / 2, Z0);
    back.receiveShadow = true;
    scene.add(back);

    const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(Z1 - Z0, H), wallMat);
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.position.set(X1, H / 2, (Z0 + Z1) / 2);
    scene.add(rightWall);

    // window wall (left): glass + mullions + bright garden backdrop
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(Z1 - Z0, 3.1), glassMat);
    glass.rotation.y = Math.PI / 2;
    glass.position.set(X0, 1.65, (Z0 + Z1) / 2);
    scene.add(glass);
    for (let z = Z0; z <= Z1 + 0.01; z += 1.57) scene.add(box(0.07, H, 0.07, black, X0, H / 2, z, false));
    scene.add(box(0.07, 0.07, Z1 - Z0, black, X0, 3.15, (Z0 + Z1) / 2, false));
    scene.add(box(0.07, 0.2, Z1 - Z0, wallMat, X0, 0.1, (Z0 + Z1) / 2, false));
    scene.add(box(0.07, 0.45, Z1 - Z0, wallMat, X0, 3.375, (Z0 + Z1) / 2, false));

    const gardenTex = keep(
      canvasTex(1024, 512, (g) => {
        const r = rng(12);
        const sky = g.createLinearGradient(0, 0, 0, 512);
        sky.addColorStop(0, "#f4f1d8");
        sky.addColorStop(1, "#c8d59a");
        g.fillStyle = sky;
        g.fillRect(0, 0, 1024, 512);
        for (let i = 0; i < 260; i++) {
          const x = r() * 1024,
            y = r() * 400,
            rad = 20 + r() * 60;
          const gr = g.createRadialGradient(x, y, 0, x, y, rad);
          const t = r();
          gr.addColorStop(0, t > 0.5 ? "rgba(70,120,40,0.7)" : "rgba(130,160,60,0.6)");
          gr.addColorStop(1, "rgba(120,150,60,0)");
          g.fillStyle = gr;
          g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
        }
      })
    );
    const garden = new THREE.Mesh(new THREE.PlaneGeometry(26, 9), new THREE.MeshBasicMaterial({ map: gardenTex, toneMapped: false }));
    garden.rotation.y = Math.PI / 2;
    garden.position.set(X0 - 3, 3.2, 1.3);
    scene.add(garden);

    /* ---------- bar ---------- */
    const BAR_H = 1.05;
    // dark core + stone top + LED strip
    scene.add(box(6.0, 1.0, 0.9, black, 0, 0.5, 0));
    scene.add(box(6.3, 0.06, 1.2, stone, 0, BAR_H, 0.05));
    scene.add(box(6.0, 0.012, 0.03, ledMat, 0, 0.995, 0.5, false));
    scene.add(box(0.03, 0.012, 0.8, ledMat, 3.07, 0.995, 0.05, false));

    // fluted oak slats on the customer front and the right end
    const slatGeo = new THREE.BoxGeometry(0.034, 0.98, 0.05);
    const front = new THREE.InstancedMesh(slatGeo, oakBar, 124);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 124; i++) {
      dummy.position.set(-3.0 + 0.025 + i * 0.0484, 0.5, 0.47);
      dummy.updateMatrix();
      front.setMatrixAt(i, dummy.matrix);
    }
    front.castShadow = front.receiveShadow = true;
    scene.add(front);
    const endGeo = new THREE.BoxGeometry(0.05, 0.98, 0.034);
    const end = new THREE.InstancedMesh(endGeo, oakBar, 20);
    for (let i = 0; i < 20; i++) {
      dummy.position.set(3.02, 0.5, -0.43 + i * 0.0484);
      dummy.updateMatrix();
      end.setMatrixAt(i, dummy.matrix);
    }
    end.castShadow = end.receiveShadow = true;
    scene.add(end);
    disposables.push(slatGeo, endGeo);

    // flat-top grill on the kitchen side of the bar + plancha with the flambé pan
    scene.add(box(1.5, 0.014, 0.55, steelDark, -1.5, BAR_H + 0.036, -0.2));
    for (let i = 0; i < 14; i++) scene.add(box(1.4, 0.012, 0.012, black, -1.5, BAR_H + 0.048, -0.42 + i * 0.033, false));
    scene.add(box(1.3, 0.014, 0.6, steel, 1.2, BAR_H + 0.036, -0.2));

    // flambé pan
    const pan = cyl(0.15, 0.12, 0.045, steel, 1.2, BAR_H + 0.07, -0.2, 32);
    scene.add(pan);
    scene.add(cyl(0.135, 0.135, 0.004, black, 1.2, BAR_H + 0.093, -0.2, 32));
    const handle = box(0.3, 0.015, 0.02, black, 1.2 + 0.28, BAR_H + 0.085, -0.2);
    scene.add(handle);

    // placemats, plates, glasses, condiments along the bar
    const mat = keep(new THREE.MeshStandardMaterial({ color: "#26272a", roughness: 0.8 }));
    for (let i = 0; i < 5; i++) {
      const x = -2.2 + i * 0.9;
      scene.add(box(0.5, 0.004, 0.32, mat, x, BAR_H + 0.032, 0.32, false));
      scene.add(cyl(0.12, 0.1, 0.018, white, x, BAR_H + 0.046, 0.32, 32));
      scene.add(box(0.2, 0.01, 0.13, white, x + 0.0, BAR_H + 0.066, 0.31, false)); // folded napkin
      // wine glass
      const gx = x + 0.28,
        gz = 0.2;
      scene.add(cyl(0.004, 0.004, 0.09, glassMat, gx, BAR_H + 0.08, gz, 8));
      const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.04, 20, 14), glassMat);
      bowl.position.set(gx, BAR_H + 0.16, gz);
      bowl.scale.set(1, 1.2, 1);
      scene.add(bowl);
      scene.add(cyl(0.05, 0.05, 0.002, glassMat, gx, BAR_H + 0.033, gz, 20));
    }
    // condiments + herb pot at the right end
    scene.add(cyl(0.05, 0.045, 0.1, black, 2.6, BAR_H + 0.08, 0.1));
    scene.add(cyl(0.045, 0.04, 0.1, black, 2.72, BAR_H + 0.08, 0.1));
    scene.add(cyl(0.04, 0.04, 0.14, white, 2.2, BAR_H + 0.1, 0.0));
    scene.add(cyl(0.12, 0.1, 0.16, black, 2.9, BAR_H + 0.11, 0.0));
    for (let i = 0; i < 9; i++) {
      const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.07 + (i % 3) * 0.015, 1), leaf);
      s.position.set(2.9 + Math.cos(i * 1.4) * 0.07, BAR_H + 0.25 + (i % 4) * 0.035, Math.sin(i * 1.4) * 0.07);
      s.castShadow = true;
      scene.add(s);
    }

    /* ---------- kitchen back wall: green tile, steel line, shelves ---------- */
    const tileTex = keep(
      canvasTex(512, 512, (g) => {
        const r = rng(19);
        g.fillStyle = "#3d4a38";
        g.fillRect(0, 0, 512, 512);
        for (let x = 0; x < 16; x++)
          for (let y = 0; y < 4; y++) {
            const v = 0.85 + r() * 0.3;
            g.fillStyle = `rgb(${105 * v},${130 * v},${98 * v})`;
            g.fillRect(x * 32 + 1.5, y * 128 + 1.5, 29, 125);
            g.fillStyle = "rgba(255,255,255,0.12)";
            g.fillRect(x * 32 + 3, y * 128 + 3, 8, 120);
          }
      }, [4.4, 1.9])
    );
    const tilePlane = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.4), keep(new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.28 })));
    tilePlane.position.set(1.75, 1.65, Z0 + 0.01);
    tilePlane.receiveShadow = true;
    scene.add(tilePlane);

    // steel back counter + range with pots
    scene.add(box(3.4, 0.9, 0.7, steel, 1.65, 0.45, Z0 + 0.35));
    scene.add(box(3.46, 0.04, 0.74, steelDark, 1.65, 0.92, Z0 + 0.36));
    for (let i = 0; i < 4; i++) scene.add(box(0.012, 0.8, 0.012, steelDark, 0.45 + i * 0.85, 0.45, Z0 + 0.71, false));
    scene.add(box(0.9, 0.06, 0.62, black, 1.1, 0.97, Z0 + 0.36));
    for (const bx of [0.85, 1.35]) for (const bz of [-3.2, -2.95]) scene.add(cyl(0.07, 0.07, 0.012, steelDark, bx, 1.01, bz));
    scene.add(cyl(0.11, 0.11, 0.14, steel, 0.88, 1.08, -3.2));
    scene.add(cyl(0.1, 0.1, 0.1, steel, 1.35, 1.06, -2.96));
    scene.add(box(0.4, 0.07, 0.3, steelDark, 2.5, 0.99, -3.1)); // tray
    // steel shelves with bottles and plates
    for (const [y, x] of [
      [1.5, 1.7],
      [1.95, 1.7],
    ] as [number, number][]) {
      scene.add(box(2.2, 0.025, 0.28, steel, x, y, Z0 + 0.15));
      for (let i = 0; i < 7; i++)
        scene.add(cyl(0.025, 0.03, 0.17 + (i % 3) * 0.04, i % 2 ? glassMat : black, x - 0.9 + i * 0.28, y + 0.1, Z0 + 0.15, 12));
    }
    // reach-in fridge/pass on the kitchen floor
    scene.add(box(0.9, 0.9, 0.7, steel, -0.6, 0.45, Z0 + 0.35));

    /* ---------- canopy, chalkboard, hood ---------- */
    scene.add(box(6.3, 1.25, 2.9, oakDark, 0.05, 2.97, -1.95)); // oak soffit over the kitchen
    const cb = keep(
      canvasTex(1536, 512, (g) => {
        const r = rng(33);
        g.fillStyle = "#25292c";
        g.fillRect(0, 0, 1536, 512);
        for (let i = 0; i < 4000; i++) {
          g.fillStyle = `rgba(255,255,255,${0.02 + r() * 0.04})`;
          g.fillRect(r() * 1536, r() * 512, 2 + r() * 8, 1);
        }
        g.fillStyle = "#e9e6dc";
        g.strokeStyle = "#e9e6dc";
        g.font = "italic 64px 'Segoe Script','Bradley Hand',cursive";
        g.fillText("TODAY'S SPECIAL", 470, 120);
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(470, 148);
        g.lineTo(1160, 148);
        g.stroke();
        g.font = "italic 48px 'Segoe Script','Bradley Hand',cursive";
        ["Grilled Salmon", "Truffle Risotto", "Seasonal Vegetables", "Homemade Pasta"].forEach((t, i) => {
          g.fillText("• " + t, 470, 230 + i * 70);
        });
        // little leaf sprigs
        const sprig = (x: number, y: number, s: number) => {
          g.beginPath();
          g.moveTo(x, y + 200 * s);
          g.lineTo(x, y);
          g.stroke();
          for (let k = 0; k < 6; k++) {
            g.beginPath();
            g.ellipse(x - 22 * s, y + 30 * s + k * 28 * s, 18 * s, 8 * s, -0.6, 0, Math.PI * 2);
            g.ellipse(x + 22 * s, y + 20 * s + k * 28 * s, 18 * s, 8 * s, 0.6, 0, Math.PI * 2);
            g.stroke();
          }
        };
        sprig(140, 150, 1.2);
        sprig(1340, 100, 1.4);
      })
    );
    const board = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 1.1), new THREE.MeshStandardMaterial({ map: cb, roughness: 0.9 }));
    board.position.set(-1.45, 2.95, -0.495);
    scene.add(board);
    disposables.push(board.geometry, board.material as THREE.Material);
    const fr = (w: number, h: number, x: number, y: number) => scene.add(box(w, h, 0.07, oakBar, x, y, -0.515));
    fr(3.5, 0.1, -1.45, 3.53);
    fr(3.5, 0.1, -1.45, 2.37);
    fr(0.1, 1.2, -3.2, 2.95);
    fr(0.1, 1.2, 0.3, 2.95);

    // steel hood with louvered face
    scene.add(box(2.9, 0.35, 1.9, steel, 1.7, 2.12, -2.35));
    for (let i = 0; i < 11; i++) {
      const f = box(2.86, 0.02, 0.07, steelDark, 1.7, 1.97 + i * 0.016, -1.38 - i * 0.012, false);
      f.rotation.x = -0.65;
      scene.add(f);
    }
    // downlights
    const spot = (x: number, y: number, z: number, down = true) => {
      const m = new THREE.Mesh(new THREE.CircleGeometry(0.05, 20), glowMat);
      m.rotation.x = down ? Math.PI / 2 : 0;
      m.position.set(x, y, z);
      scene.add(m);
    };
    for (const x of [-2.6, -1.6, -0.6, 0.4]) spot(x, 2.34, -0.9);
    for (const x of [-4, -2, 0, 2, 4]) for (const z of [0.5, 2.5, 4.5]) spot(x, H - 0.005, z);

    // oak post, slatted wall, right-hand shelves
    scene.add(box(0.14, H, 0.3, oakBar, 3.28, H / 2, Z0 + 0.2));
    const wslat = new THREE.BoxGeometry(0.05, 0.075, 3.0);
    const slats = new THREE.InstancedMesh(wslat, oakBar, 33);
    // slats run horizontally along the back wall (x), so rotate the long side to x
    slats.geometry = new THREE.BoxGeometry(3.2, 0.075, 0.05);
    const r2 = rng(71);
    for (let i = 0; i < 33; i++) {
      dummy.position.set(4.95, 0.12 + i * 0.105, Z0 + 0.03 + r2() * 0.04);
      dummy.updateMatrix();
      slats.setMatrixAt(i, dummy.matrix);
    }
    slats.castShadow = slats.receiveShadow = true;
    scene.add(slats);
    disposables.push(wslat, slats.geometry);

    for (const y of [1.65, 2.05]) {
      scene.add(box(0.95, 0.04, 0.3, oakBar, 3.85, y, Z0 + 0.2));
      for (let i = 0; i < 4; i++) scene.add(cyl(0.11 - i * 0.004, 0.1, 0.016, white, 3.7 + (i % 2) * 0.01, y + 0.03 + i * 0.016, Z0 + 0.2, 28));
      scene.add(cyl(0.025, 0.03, 0.2, glassMat, 4.1, y + 0.12, Z0 + 0.2, 10));
      scene.add(cyl(0.025, 0.03, 0.18, black, 4.2, y + 0.11, Z0 + 0.2, 10));
    }
    for (let i = 0; i < 7; i++) {
      const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.07, 1), leaf);
      s.position.set(3.55 + (i % 3) * 0.06, 2.25 + (i % 4) * 0.05 - i * 0.02, Z0 + 0.2 + Math.sin(i) * 0.05);
      scene.add(s);
    }

    /* ---------- pendant lamps by the window ---------- */
    for (const z of [0.4, 2.6]) {
      scene.add(cyl(0.004, 0.004, 1.3, black, -4.4, H - 0.65, z, 6));
      const shade = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.2, 32, 1, true), new THREE.MeshStandardMaterial({ color: "#1b1b1c", side: THREE.DoubleSide, roughness: 0.5 }));
      shade.position.set(-4.4, H - 1.4, z);
      shade.castShadow = true;
      scene.add(shade);
      disposables.push(shade.geometry, shade.material as THREE.Material);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), glowMat);
      bulb.position.set(-4.4, H - 1.47, z);
      scene.add(bulb);
    }

    /* ---------- stools ---------- */
    const stoolMats: StoolMats = { wood: chairWood, fabric: green, cane: caneMat };
    for (let i = 0; i < 5; i++) {
      const s = buildStool(stoolMats);
      s.position.set(-2.2 + i * 0.9, 0, 1.15);
      s.rotation.y = Math.PI + (i % 2 ? 0.04 : -0.03); // face the bar
      scene.add(s);
    }

    /* ---------- animated flame ---------- */
    const flameTex = keep(
      canvasTex(128, 256, (g) => {
        const gr = g.createRadialGradient(64, 170, 4, 64, 150, 100);
        gr.addColorStop(0, "rgba(255,250,200,1)");
        gr.addColorStop(0.25, "rgba(255,190,50,0.95)");
        gr.addColorStop(0.6, "rgba(255,95,10,0.45)");
        gr.addColorStop(1, "rgba(255,60,0,0)");
        g.fillStyle = gr;
        g.fillRect(0, 0, 128, 256);
      })
    );
    const flames: THREE.Sprite[] = [];
    for (let i = 0; i < 9; i++) {
      const sm = new THREE.SpriteMaterial({
        map: flameTex,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
      });
      disposables.push(sm);
      const sp = new THREE.Sprite(sm);
      sp.position.set(1.2, BAR_H + 0.2, -0.2);
      flames.push(sp);
      scene.add(sp);
    }

    /* ---------- controls ---------- */
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(-0.4, 1.15, -0.4);
    controls.enableDamping = true;
    controls.minDistance = 1.5;
    controls.maxDistance = 12;
    controls.maxPolarAngle = Math.PI / 2 - 0.02;

    const ro = new ResizeObserver(() => {
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    });
    ro.observe(mount);

    const clock = new THREE.Clock();
    let raf = 0;
    const tick = () => {
      const t = clock.getElapsedTime();
      flames.forEach((f, i) => {
        const ph = t * (5 + i * 0.7) + i * 1.9;
        const h = 0.34 + 0.12 * Math.sin(ph) + (i % 3) * 0.05;
        f.scale.set(0.2 + 0.05 * Math.sin(ph * 1.3 + i), h, 1);
        f.position.set(1.2 + Math.sin(ph * 0.8) * 0.045 * ((i % 4) - 1.5), BAR_H + 0.1 + h / 2, -0.2 + Math.cos(ph * 0.6) * 0.04);
        (f.material as THREE.SpriteMaterial).opacity = 0.65 + 0.3 * Math.sin(ph * 1.1 + 1);
      });
      flameLight.intensity = 7 + 2.5 * Math.sin(t * 17) + 1.5 * Math.sin(t * 7.3);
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
      [steel, steelDark, black, white, glassMat, leaf, glowMat, ledMat, green, caneMat, chairWood, oakBar, oakDark, stone, floorMat, wallMat, ceilMat, mat].forEach((m) => m.dispose());
      disposables.forEach((d) => d.dispose());
      pmrem.dispose();
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} style={{ width: "100%", height: "100%" }} />;
}
