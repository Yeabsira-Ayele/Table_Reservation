import * as THREE from 'three';
import { makeBuilders } from '../builders';
import { mat, type Materials } from '../materials';

/**
 * Premium three-group espresso machine
 * (black gloss housing, brushed-steel back panel, group displays + button
 * panels, cup-warmer gallery with a stack of cups, steam wands, pressure
 * gauge and a big stainless drip tray with a grille).
 *
 * Everything is built in a local group whose origin is the centre of the
 * machine on the counter surface (y = 0 is the counter top, z = 0 is the
 * machine centre, +z faces the customers).
 */

export interface EspressoMachineDeps {
  M: Materials;
  /** counter surface height */
  TOP: number;
  brass: THREE.Material;
  graphite: THREE.Material;
  /** absolute (barRoot space) point light helper from bar.ts */
  pointLight: (
    color: number,
    intensity: number,
    distance: number,
    x: number,
    y: number,
    z: number,
  ) => void;
  /** machine centre x / z (barRoot space) */
  x?: number;
  z?: number;
}

// ---------- canvas helpers ----------

const SANS = '"Helvetica Neue", Arial, sans-serif';
const MONO = '"DSEG7 Classic", "Courier New", monospace';

function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function toTexture(c: HTMLCanvasElement, anisotropy = 8): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = anisotropy;
  return t;
}

function rrect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

// ---------- textures ----------

/** Vertical brushed stainless steel with warm reflections from the group lights. */
function makeBrushedSteelTexture(): THREE.CanvasTexture {
  const W = 1024;
  const H = 512;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(c);

  const base = ctx.createLinearGradient(0, 0, 0, H);
  base.addColorStop(0, '#8e9296');
  base.addColorStop(0.45, '#cfd2d4');
  base.addColorStop(1, '#80848a');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, W, H);

  // brushed streaks
  for (let i = 0; i < 2600; i++) {
    const light = Math.random() > 0.5;
    const a = 0.03 + Math.random() * 0.07;
    ctx.fillStyle = light ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`;
    ctx.fillRect(Math.random() * W, 0, 0.6 + Math.random() * 1.4, H);
  }

  // warm reflections under each group head
  for (const fx of [0.2, 0.5, 0.8]) {
    const g = ctx.createRadialGradient(W * fx, H * 0.35, 0, W * fx, H * 0.35, 230);
    g.addColorStop(0, 'rgba(255,196,120,0.38)');
    g.addColorStop(1, 'rgba(255,196,120,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  // darker edges
  const v = ctx.createLinearGradient(0, 0, W, 0);
  v.addColorStop(0, 'rgba(0,0,0,0.35)');
  v.addColorStop(0.08, 'rgba(0,0,0,0)');
  v.addColorStop(0.92, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.35)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);

  return toTexture(c);
}

/** Small black temperature display, e.g. "93.0°C". */
function makeDisplayTexture(text: string): THREE.CanvasTexture {
  const c = makeCanvas(256, 70);
  const ctx = c.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(c);
  ctx.fillStyle = '#050606';
  rrect(ctx, 2, 2, 252, 66, 10);
  ctx.fill();
  ctx.strokeStyle = '#2a2c2e';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.shadowColor = 'rgba(170,215,255,0.8)';
  ctx.shadowBlur = 8;
  ctx.fillStyle = '#eaf4ff';
  ctx.font = `600 38px ${MONO}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 37);
  return toTexture(c);
}

/** Four silver programme buttons with cup icons. */
function makeButtonPanelTexture(): THREE.CanvasTexture {
  const c = makeCanvas(512, 128);
  const ctx = c.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(c);

  ctx.fillStyle = '#0b0c0d';
  rrect(ctx, 2, 2, 508, 124, 14);
  ctx.fill();

  for (let i = 0; i < 4; i++) {
    const x = 14 + i * 122;
    const y = 14;
    const g = ctx.createLinearGradient(0, y, 0, y + 100);
    g.addColorStop(0, '#eceef0');
    g.addColorStop(1, '#a3a7ab');
    ctx.fillStyle = g;
    rrect(ctx, x, y, 110, 100, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();

    const cx = x + 55;
    ctx.strokeStyle = '#1b1c1e';
    ctx.fillStyle = '#1b1c1e';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    if (i < 3) {
      // cup
      ctx.beginPath();
      ctx.moveTo(cx - 20, y + 48);
      ctx.lineTo(cx + 16, y + 48);
      ctx.quadraticCurveTo(cx + 16, y + 74, cx - 2, y + 74);
      ctx.quadraticCurveTo(cx - 20, y + 74, cx - 20, y + 48);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + 18, y + 57, 8, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
      // 1 / 2 / 3 dots above the cup
      for (let d = 0; d <= i; d++) {
        ctx.beginPath();
        ctx.arc(cx - 6 + d * 12 - i * 6, y + 30, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // manual / flush: droplet
      ctx.beginPath();
      ctx.moveTo(cx, y + 24);
      ctx.quadraticCurveTo(cx + 24, y + 54, cx, y + 76);
      ctx.quadraticCurveTo(cx - 24, y + 54, cx, y + 24);
      ctx.fill();
    }
  }
  return toTexture(c);
}

/** Pressure gauge dial. */
function makeGaugeTexture(): THREE.CanvasTexture {
  const S = 256;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(c);
  const cx = S / 2;
  const cy = S / 2;

  ctx.fillStyle = '#f4efe4';
  ctx.beginPath();
  ctx.arc(cx, cy, 124, 0, Math.PI * 2);
  ctx.fill();

  const a0 = Math.PI * 0.75;
  const sweep = Math.PI * 1.5;
  // red zone
  ctx.strokeStyle = '#c0322b';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(cx, cy, 100, a0 + sweep * 0.82, a0 + sweep);
  ctx.stroke();

  // ticks
  ctx.strokeStyle = '#1a1a1a';
  for (let i = 0; i <= 20; i++) {
    const a = a0 + (sweep * i) / 20;
    const long = i % 5 === 0;
    ctx.lineWidth = long ? 4 : 2;
    const r1 = long ? 78 : 86;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.lineTo(cx + Math.cos(a) * 110, cy + Math.sin(a) * 110);
    ctx.stroke();
  }

  ctx.fillStyle = '#1a1a1a';
  ctx.font = `700 22px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.fillText('BAR', cx, cy + 62);
  ctx.font = `600 15px ${SANS}`;
  ctx.fillText('PROFESSIONAL', cx, cy - 40);

  // needle (~9 bar)
  const na = a0 + sweep * 0.46;
  ctx.strokeStyle = '#c0322b';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - Math.cos(na) * 18, cy - Math.sin(na) * 18);
  ctx.lineTo(cx + Math.cos(na) * 92, cy + Math.sin(na) * 92);
  ctx.stroke();
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(cx, cy, 9, 0, Math.PI * 2);
  ctx.fill();

  return toTexture(c);
}

// ---------- the machine ----------

export function buildEspressoMachine(barRoot: THREE.Object3D, deps: EspressoMachineDeps) {
  const { M, TOP, brass, graphite, pointLight } = deps;
  const mx = deps.x ?? -5.1;
  const mz = deps.z ?? -5.85;
  const W = 1.8; // overall width

  const mach = new THREE.Group();
  mach.position.set(mx, TOP, mz);
  barRoot.add(mach);

  const { box, cyl } = makeBuilders(mach);

  // ---------- materials ----------
  const steelTex = makeBrushedSteelTexture();
  // no env map in the scene: emissive map keeps the steel bright and warm
  const steel = new THREE.MeshStandardMaterial({
    map: steelTex,
    metalness: 0.7,
    roughness: 0.32,
    emissive: 0xffffff,
    emissiveMap: steelTex,
    emissiveIntensity: 0.32,
  });
  const body = mat(0x0c0d0f, { roughness: 0.26, metalness: 0.5 });
  const handleMat = mat(0x0a0a0b, { roughness: 0.35, metalness: 0.2 });
  const spotMat = new THREE.MeshBasicMaterial({ color: 0xffe2b0 });

  const cylR = (
    rt: number,
    rb: number,
    h: number,
    material: THREE.Material,
    x: number,
    y: number,
    z: number,
    rx = 0,
    ry = 0,
    rz = 0,
    seg = 20,
  ) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), material);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    mach.add(m);
    return m;
  };

  const plane = (w: number, h: number, material: THREE.Material, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
    m.position.set(x, y, z);
    mach.add(m);
    return m;
  };

  // ---------- layout constants ----------
  const GROUPS = [-0.58, 0, 0.58];
  const TRAY_TOP = 0.19; // top of the stainless drip tray
  const HOUSING_BOTTOM = 0.62;
  const HOUSING_TOP = 0.92;
  const HOUSING_Z = -0.05; // centre of housing depth
  const FRONT = 0.2; // front face of the housing
  const PANEL_Z = -0.2; // brushed steel back panel

  // ---------- feet ----------
  for (const fx of [-0.7, 0.7]) {
    for (const fz of [0.0, 0.3]) {
      cyl(0.035, 0.04, 0.04, handleMat, fx, 0.02, fz, null, 14);
    }
  }

  // ---------- stainless drip tray ----------
  box(W, 0.15, 0.36, steel, 0, 0.115, 0.17);
  // black end caps
  for (const sx of [-1, 1]) {
    box(0.05, 0.16, 0.38, body, sx * (W / 2 - 0.025), 0.115, 0.17);
  }
  // chrome lip + brass nameplate
  box(W - 0.1, 0.008, 0.012, M.chrome, 0, TRAY_TOP, 0.352);
  box(0.36, 0.035, 0.008, brass, 0, 0.115, 0.364);
  // grille: dark base with chrome slats
  box(W - 0.1, 0.01, 0.3, graphite, 0, TRAY_TOP + 0.005, 0.17);
  {
    const N = 36;
    const slats = new THREE.InstancedMesh(new THREE.BoxGeometry(0.014, 0.012, 0.28), M.chrome, N);
    const d = new THREE.Object3D();
    const span = W - 0.16;
    for (let i = 0; i < N; i++) {
      d.position.set(-span / 2 + (i * span) / (N - 1), TRAY_TOP + 0.012, 0.17);
      d.updateMatrix();
      slats.setMatrixAt(i, d.matrix);
    }
    slats.instanceMatrix.needsUpdate = true;
    mach.add(slats);
  }

  // ---------- back panel + side panels ----------
  box(W - 0.14, 0.43, 0.02, steel, 0, 0.405, PANEL_Z);
  for (const sx of [-1, 1]) {
    box(0.07, 0.44, 0.5, body, sx * (W / 2 - 0.035), 0.41, HOUSING_Z);
  }

  // ---------- upper housing ----------
  box(W, HOUSING_TOP - HOUSING_BOTTOM, 0.5, body, 0, (HOUSING_TOP + HOUSING_BOTTOM) / 2, HOUSING_Z);
  // chrome + brass trim along the underside of the housing
  box(W - 0.02, 0.012, 0.01, M.chrome, 0, HOUSING_BOTTOM + 0.004, FRONT + 0.002);
  box(W - 0.06, 0.006, 0.008, brass, 0, HOUSING_BOTTOM + 0.02, FRONT + 0.003);

  // displays + button panels
  const btnTex = makeButtonPanelTexture();
  const btnMat = new THREE.MeshBasicMaterial({ map: btnTex, transparent: true });
  ['93.0°C', '92.5°C', '93.2°C'].forEach((t, i) => {
    const gx = GROUPS[i];
    plane(0.13, 0.036, new THREE.MeshBasicMaterial({ map: makeDisplayTexture(t), transparent: true }), gx, 0.86, FRONT + 0.001);
    plane(0.3, 0.075, btnMat, gx, 0.77, FRONT + 0.001);
  });

  // steam knob on the right of the housing
  const knobX = W / 2 - 0.12;
  cylR(0.045, 0.045, 0.02, M.chrome, knobX, 0.78, FRONT + 0.005, Math.PI / 2, 0, 0, 28);
  cylR(0.036, 0.036, 0.03, handleMat, knobX, 0.78, FRONT + 0.02, Math.PI / 2, 0, 0, 28);

  // ---------- cup warmer + gallery rail ----------
  box(W - 0.02, 0.02, 0.5, M.chrome, 0, HOUSING_TOP + 0.01, HOUSING_Z);
  const railY = 1.03;
  const railFront = 0.17;
  const railBack = -0.27;
  const railHalf = W / 2 - 0.05;
  cylR(0.007, 0.007, railHalf * 2, M.chrome, 0, railY, railFront, 0, 0, Math.PI / 2, 8);
  cylR(0.007, 0.007, railHalf * 2, M.chrome, 0, railY, railBack, 0, 0, Math.PI / 2, 8);
  for (const sx of [-railHalf, railHalf]) {
    cylR(0.007, 0.007, railFront - railBack, M.chrome, sx, railY, (railFront + railBack) / 2, Math.PI / 2, 0, 0, 8);
  }
  for (const px of [-railHalf, -railHalf / 3, railHalf / 3, railHalf]) {
    for (const pz of [railFront, railBack]) {
      cyl(0.007, 0.007, 0.1, M.chrome, px, 0.99, pz, null, 8);
    }
  }

  // cups: lathe-turned profile, instanced (bodies + handles)
  {
    const profile = [
      [0, 0],
      [0.024, 0],
      [0.03, 0.006],
      [0.044, 0.04],
      [0.048, 0.062],
      [0.045, 0.062],
      [0.04, 0.04],
      [0.026, 0.014],
      [0, 0.012],
    ].map(([r, y]) => new THREE.Vector2(r, y));
    const cupGeo = new THREE.LatheGeometry(profile, 24);
    const handleGeo = new THREE.TorusGeometry(0.017, 0.0045, 6, 12, Math.PI);

    const rackY = HOUSING_TOP + 0.02;
    const S = 1.1;
    const spots: { x: number; y: number; z: number; yaw: number }[] = [];
    for (let i = 0; i < 9; i++) {
      const x = -0.78 + i * 0.195;
      spots.push({ x, y: rackY, z: -0.15, yaw: 0.2 + ((i * 5) % 3) * 0.15 });
      spots.push({ x: x + 0.02, y: rackY, z: 0.06, yaw: -0.3 + ((i * 7) % 4) * 0.12 });
    }
    for (let i = 1; i < 8; i++) {
      spots.push({ x: -0.78 + i * 0.195, y: rackY + 0.062, z: -0.15, yaw: 0.1 + (i % 3) * 0.2 });
    }

    const cups = new THREE.InstancedMesh(cupGeo, M.ceramic, spots.length);
    const handles = new THREE.InstancedMesh(handleGeo, M.ceramic, spots.length);
    const d = new THREE.Object3D();
    spots.forEach((s, i) => {
      d.position.set(s.x, s.y, s.z);
      d.rotation.set(0, s.yaw, 0);
      d.scale.setScalar(S);
      d.updateMatrix();
      cups.setMatrixAt(i, d.matrix);

      d.position.set(
        s.x + Math.cos(s.yaw) * 0.046 * S,
        s.y + 0.042 * S,
        s.z - Math.sin(s.yaw) * 0.046 * S,
      );
      d.rotation.set(0, s.yaw, -Math.PI / 2);
      d.scale.setScalar(S);
      d.updateMatrix();
      handles.setMatrixAt(i, d.matrix);
    });
    cups.instanceMatrix.needsUpdate = true;
    handles.instanceMatrix.needsUpdate = true;
    cups.castShadow = handles.castShadow = true;
    mach.add(cups, handles);
  }

  // ---------- group heads + portafilters ----------
  GROUPS.forEach((gx) => {
    cyl(0.078, 0.078, 0.09, M.chrome, gx, HOUSING_BOTTOM - 0.045, 0, null, 24); // group head
    cyl(0.064, 0.06, 0.03, M.chrome, gx, 0.51, 0, null, 24); // flare ring
    cyl(0.062, 0.05, 0.05, M.chrome, gx, 0.47, 0, null, 24); // portafilter bell
    // twin spouts
    for (const sx of [-0.022, 0.022]) {
      cyl(0.01, 0.007, 0.05, M.chrome, gx + sx, 0.42, 0, null, 10);
    }
    // black handle, angled forward-left like on the real machine
    const pf = new THREE.Group();
    pf.position.set(gx, 0.475, 0);
    pf.rotation.y = -0.6;
    pf.add(
      (() => {
        const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.026, 0.07, 14), M.chrome);
        neck.rotation.x = Math.PI / 2;
        neck.position.z = 0.07;
        return neck;
      })(),
      (() => {
        const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.014, 0.17, 16), handleMat);
        grip.rotation.x = Math.PI / 2;
        grip.position.z = 0.17;
        return grip;
      })(),
    );
    mach.add(pf);
  });

  // warm under-housing spot lights
  for (const sx of [-0.84, -0.29, 0.29, 0.84]) {
    cyl(0.012, 0.012, 0.004, spotMat, sx, HOUSING_BOTTOM - 0.002, 0.1, null, 10);
  }
  pointLight(0xffb066, 0.35, 1.6, mx - 0.29, TOP + 0.55, mz + 0.1);
  pointLight(0xffb066, 0.35, 1.6, mx + 0.29, TOP + 0.55, mz + 0.1);

  // ---------- pressure gauge ----------
  {
    const gx = -0.72;
    const gy = 0.31;
    cylR(0.055, 0.055, 0.02, M.chrome, gx, gy, PANEL_Z + 0.02, Math.PI / 2, 0, 0, 28);
    plane(0.09, 0.09, new THREE.MeshBasicMaterial({ map: makeGaugeTexture(), transparent: true }), gx, gy, PANEL_Z + 0.032);
  }

  // ---------- steam wands ----------
  for (const sx of [-1, 1]) {
    const wx = sx * 0.76;
    cyl(0.018, 0.018, 0.07, handleMat, wx, HOUSING_BOTTOM - 0.035, 0.08, null, 12); // joint
    const tube = cyl(0.01, 0.01, 0.3, M.chrome, wx, 0.41, 0.08, null, 10);
    tube.rotation.z = sx * -0.06;
    cyl(0.016, 0.012, 0.03, handleMat, wx + sx * 0.018, 0.255, 0.08, null, 10); // tip sleeve
  }

  // shadows for the solid parts (flat screens / lights stay out of the shadow pass)
  mach.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh && !(m.material instanceof THREE.MeshBasicMaterial)) {
      m.castShadow = true;
      m.receiveShadow = true;
    }
  });

  return mach;
}