import * as THREE from 'three';
import { makeBuilders } from '../builders';
import { mat, type Materials } from '../materials';

// ---------- canvas helpers ----------

/** Plain DOM canvas, independent of the project's makeCanvas helper. */
function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

const SERIF = '"Playfair Display", "Cormorant Garamond", Georgia, "Times New Roman", serif';
const SANS = '"Helvetica Neue", Arial, sans-serif';

/** Draw text centred on cx with manual letter spacing (works in every browser). */
function spaced(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  y: number,
  spacing: number,
) {
  const chars = [...text];
  const widths = chars.map((c) => ctx.measureText(c).width);
  const total = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);
  let x = cx - total / 2;
  ctx.textAlign = 'left';
  chars.forEach((c, i) => {
    ctx.fillText(c, x, y);
    x += widths[i] + spacing;
  });
}

function canvasMaterial(canvas: HTMLCanvasElement, transparent = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return new THREE.MeshBasicMaterial({ map: tex, transparent });
}

function goldGradient(ctx: CanvasRenderingContext2D, y0: number, y1: number) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, '#f8e6b0');
  g.addColorStop(0.5, '#d9b26a');
  g.addColorStop(1, '#a87c36');
  return g;
}

// ---------- textures ----------

/** Nero-marquina style marble: near-black stone with fine gold and white veining. */
function makeMarbleTexture(): THREE.CanvasTexture {
  const W = 2048;
  const H = 320;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(c);

  const base = ctx.createLinearGradient(0, 0, W, 0);
  base.addColorStop(0, '#1a1816');
  base.addColorStop(0.5, '#262220');
  base.addColorStop(1, '#1b1917');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, W, H);

  // soft clouds
  for (let i = 0; i < 70; i++) {
    const x = Math.random() * W;
    const y = Math.random() * H;
    const r = 40 + Math.random() * 150;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(90,80,70,0.10)');
    g.addColorStop(1, 'rgba(90,80,70,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  const vein = (x: number, y: number, angle: number, steps: number, width: number, rgb: string, alpha: number) => {
    const pts: [number, number][] = [[x, y]];
    let a = angle;
    let px = x;
    let py = y;
    for (let i = 0; i < steps; i++) {
      a += (Math.random() - 0.5) * 0.9;
      px += Math.cos(a) * (10 + Math.random() * 14);
      py += Math.sin(a) * (10 + Math.random() * 14);
      pts.push([px, py]);
    }
    const stroke = (w: number, al: number) => {
      ctx.strokeStyle = `rgba(${rgb},${al})`;
      ctx.lineWidth = w;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.stroke();
    };
    stroke(width * 5, alpha * 0.12); // soft halo
    stroke(width, alpha);
  };

  for (let i = 0; i < 9; i++) {
    const x = Math.random() * W;
    vein(x, -10, Math.PI / 2 + (Math.random() - 0.5) * 1.4, 30, 1.2 + Math.random() * 1.6, '240,232,216', 0.5);
  }
  for (let i = 0; i < 12; i++) {
    const x = Math.random() * W;
    const y = Math.random() * H;
    vein(x, y, Math.random() * Math.PI * 2, 22, 0.8 + Math.random() * 1.2, '201,161,90', 0.55);
  }
  for (let i = 0; i < 20; i++) {
    const x = Math.random() * W;
    const y = Math.random() * H;
    vein(x, y, Math.random() * Math.PI * 2, 10, 0.6, '240,232,216', 0.22);
  }

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Deep warm micro-cement for the back wall. */
function makePlasterTexture(): THREE.CanvasTexture {
  const c = makeCanvas(512, 256);
  const ctx = c.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(c);
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#241e1a');
  g.addColorStop(1, '#322a24');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 5000; i++) {
    const v = (Math.random() * 40 - 20) | 0;
    ctx.fillStyle = `rgba(${90 + v},${78 + v},${66 + v},0.10)`;
    ctx.fillRect(Math.random() * 512, Math.random() * 256, 2 + Math.random() * 6, 1 + Math.random() * 3);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// ---------- signage canvases ----------

function makeLogoCanvas() {
  const c = makeCanvas(1024, 512);
  const ctx = c.getContext('2d');
  if (!ctx) return c;

  ctx.clearRect(0, 0, 1024, 512);
  ctx.shadowColor = 'rgba(255,190,100,0.65)';
  ctx.shadowBlur = 22;
  const gold = goldGradient(ctx, 0, 512);
  ctx.strokeStyle = gold;
  ctx.fillStyle = gold;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // cup
  ctx.beginPath();
  ctx.moveTo(452, 150);
  ctx.lineTo(572, 150);
  ctx.quadraticCurveTo(572, 215, 512, 215);
  ctx.quadraticCurveTo(452, 215, 452, 150);
  ctx.stroke();
  // handle
  ctx.beginPath();
  ctx.moveTo(572, 160);
  ctx.quadraticCurveTo(606, 160, 598, 190);
  ctx.quadraticCurveTo(592, 206, 566, 204);
  ctx.stroke();
  // saucer
  ctx.beginPath();
  ctx.moveTo(430, 228);
  ctx.lineTo(594, 228);
  ctx.stroke();
  // steam
  ctx.beginPath();
  ctx.moveTo(512, 135);
  ctx.bezierCurveTo(470, 105, 545, 85, 506, 55);
  ctx.bezierCurveTo(490, 40, 500, 25, 520, 18);
  ctx.stroke();

  // wordmark (serif, gold)
  ctx.font = `500 132px ${SERIF}`;
  ctx.textBaseline = 'alphabetic';
  spaced(ctx, 'APERMUM', 512, 380, 16);

  // sub line with diamond ornaments
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(130, 448);
  ctx.lineTo(300, 448);
  ctx.moveTo(724, 448);
  ctx.lineTo(894, 448);
  ctx.stroke();
  for (const dx of [312, 712]) {
    ctx.beginPath();
    ctx.moveTo(dx, 442);
    ctx.lineTo(dx + 6, 448);
    ctx.lineTo(dx, 454);
    ctx.lineTo(dx - 6, 448);
    ctx.closePath();
    ctx.fill();
  }
  ctx.font = `500 38px ${SANS}`;
  spaced(ctx, 'COFFEE BAR', 512, 462, 16);

  return c;
}

function makeHaloCanvas() {
  const c = makeCanvas(512, 256);
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  const g = ctx.createRadialGradient(256, 128, 10, 256, 128, 250);
  g.addColorStop(0, 'rgba(255,170,80,0.40)');
  g.addColorStop(0.5, 'rgba(255,150,60,0.14)');
  g.addColorStop(1, 'rgba(255,140,50,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 256);
  return c;
}

function makeMenuCanvas() {
  const W = 768;
  const H = 1140;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  if (!ctx) return c;

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#1a1511');
  bg.addColorStop(1, '#100d0a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // double gold border
  const gold = goldGradient(ctx, 0, H);
  ctx.strokeStyle = gold;
  ctx.lineWidth = 3;
  ctx.strokeRect(22, 22, W - 44, H - 44);
  ctx.lineWidth = 1.2;
  ctx.strokeRect(34, 34, W - 68, H - 68);

  // title
  ctx.fillStyle = gold;
  ctx.font = `500 58px ${SERIF}`;
  spaced(ctx, 'MENU', W / 2, 118, 18);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = gold;
  ctx.beginPath();
  ctx.moveTo(160, 150);
  ctx.lineTo(W / 2 - 14, 150);
  ctx.moveTo(W / 2 + 14, 150);
  ctx.lineTo(W - 160, 150);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(W / 2, 142);
  ctx.lineTo(W / 2 + 8, 150);
  ctx.lineTo(W / 2, 158);
  ctx.lineTo(W / 2 - 8, 150);
  ctx.closePath();
  ctx.fill();

  const section = (title: string, rows: [string, string][], y0: number) => {
    ctx.fillStyle = gold;
    ctx.font = `600 32px ${SERIF}`;
    spaced(ctx, title, W / 2, y0, 10);
    ctx.font = `400 29px ${SERIF}`;
    rows.forEach(([name, price], i) => {
      const y = y0 + 62 + i * 56;
      ctx.fillStyle = '#f0e2c4';
      ctx.textAlign = 'left';
      ctx.fillText(name, 80, y);
      const nameW = ctx.measureText(name).width;
      ctx.textAlign = 'right';
      ctx.fillStyle = '#d9b26a';
      ctx.fillText(price, W - 80, y);
      const priceW = ctx.measureText(price).width;
      // dotted leader
      ctx.fillStyle = 'rgba(217,178,106,0.45)';
      for (let x = 80 + nameW + 14; x < W - 80 - priceW - 14; x += 9) {
        ctx.fillRect(x, y - 5, 2, 2);
      }
    });
  };

  section(
    'COFFEE',
    [
      ['Espresso', '2.00'],
      ['Americano', '2.50'],
      ['Cappuccino', '3.00'],
      ['Latte', '3.00'],
      ['Mocha', '3.50'],
      ['Caramel Latte', '3.50'],
      ['Cold Brew', '3.00'],
    ],
    225,
  );
  section(
    'NON COFFEE',
    [
      ['Matcha Latte', '3.50'],
      ['Chai Latte', '3.00'],
      ['Hot Chocolate', '2.50'],
      ['Iced Tea', '2.00'],
    ],
    700,
  );

  ctx.fillStyle = '#f0e2c4';
  ctx.textAlign = 'center';
  ctx.font = `italic 400 30px ${SERIF}`;
  ctx.fillText('Good Things', W / 2, 1040);
  ctx.fillText('Take Time', W / 2, 1080);

  return c;
}

function makeChalkCanvas() {
  const W = 512;
  const H = 640;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  ctx.fillStyle = '#13100d';
  ctx.fillRect(0, 0, W, H);
  const gold = goldGradient(ctx, 0, H);
  ctx.strokeStyle = gold;
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, W - 48, H - 48);
  ctx.lineWidth = 1;
  ctx.strokeRect(34, 34, W - 68, H - 68);

  ctx.textAlign = 'center';
  ctx.font = `500 74px ${SERIF}`;
  ctx.fillStyle = '#efe6d2';
  ctx.fillText('Good', W / 2, 190);
  ctx.fillText('Coffee', W / 2, 280);
  // ornament
  ctx.fillStyle = gold;
  ctx.fillRect(W / 2 - 60, 318, 120, 2);
  ctx.font = `italic 500 74px ${SERIF}`;
  ctx.fillText('Better', W / 2, 430);
  ctx.fillText('Days', W / 2, 520);
  return c;
}

// ---------- the bar ----------

export function buildBar(root: THREE.Object3D, M: Materials) {
  const BAR_SHIFT = -1.5;
  const barRoot = new THREE.Group();
  barRoot.position.x = BAR_SHIFT;
  root.add(barRoot);

  const { box, cyl } = makeBuilders(barRoot);

  // ---------- local materials ----------
  const marble = new THREE.MeshStandardMaterial({
    map: makeMarbleTexture(),
    roughness: 0.16,
    metalness: 0.08,
  });
  const plaster = new THREE.MeshStandardMaterial({
    map: makePlasterTexture(),
    roughness: 0.95,
    metalness: 0,
  });
  const walnutBack = mat(0x2a1a10, { roughness: 0.8 });
  const walnutPlain = mat(0x5a3720, { roughness: 0.5, metalness: 0.05 });
  // reeded front: white base colour, tinted per instance
  const fluteMat = mat(0xffffff, { roughness: 0.48, metalness: 0.05 });
  // brass: no env map in the scene, so a little emissive keeps it glowing warm
  const brass = mat(0xc9a15a, {
    roughness: 0.28,
    metalness: 0.65,
    emissive: 0x3d2c0f,
    emissiveIntensity: 0.7,
  });
  const graphite = mat(0x1c1d20, { roughness: 0.32, metalness: 0.6 });
  const cognac = mat(0x6e3a1c, { roughness: 0.42, metalness: 0.05 });
  const bean = mat(0x2a170c, { roughness: 0.7 });
  const bagDark = mat(0x16130f, { roughness: 0.85 });
  const bagKraft = mat(0x8a6a44, { roughness: 0.9 });
  const leaf = mat(0x2f5a2f, { roughness: 0.8 });
  const leafLight = mat(0x4a7a3a, { roughness: 0.8 });
  const pot = mat(0xe8e2d6, { roughness: 0.7 });
  const led = new THREE.MeshBasicMaterial({ color: 0xffb457 });
  const gaugeFace = new THREE.MeshBasicMaterial({ color: 0xf2ebdd });

  const pointLight = (
    color: number,
    intensity: number,
    distance: number,
    x: number,
    y: number,
    z: number,
  ) => {
    const light = new THREE.PointLight(color, intensity * Math.PI, distance, 1);
    light.position.set(x, y, z);
    barRoot.add(light);
  };

  /** Cylinder with free rotation (the shared `cyl` helper is upright only). */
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
    m.castShadow = m.receiveShadow = true;
    barRoot.add(m);
    return m;
  };

  const blob = (
    material: THREE.Material,
    sx: number,
    sy: number,
    sz: number,
    x: number,
    y: number,
    z: number,
    rz = 0,
  ) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), material);
    m.scale.set(sx, sy, sz);
    m.position.set(x, y, z);
    m.rotation.z = rz;
    m.castShadow = true;
    barRoot.add(m);
    return m;
  };

  const plant = (x: number, y: number, z: number, s = 1, trail = false) => {
    cyl(0.07 * s, 0.055 * s, 0.1 * s, pot, x, y + 0.05 * s, z, null, 12);
    cyl(0.072 * s, 0.072 * s, 0.01 * s, brass, x, y + 0.1 * s, z, null, 12); // brass rim
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      blob(
        i % 2 ? leaf : leafLight,
        0.06 * s,
        0.1 * s,
        0.02 * s,
        x + Math.cos(a) * 0.07 * s,
        y + (0.17 + (i % 3) * 0.04) * s,
        z + Math.sin(a) * 0.07 * s,
        Math.cos(a) * 0.5,
      );
    }
    if (trail) {
      for (let i = 0; i < 9; i++) {
        blob(
          i % 2 ? leaf : leafLight,
          0.05,
          0.07,
          0.015,
          x + 0.1 + Math.sin(i) * 0.03,
          y - 0.08 - i * 0.1,
          z + 0.08,
          0.4,
        );
      }
    }
  };

  const coffeeBag = (x: number, y: number, z: number, h = 0.3, kraft = false) => {
    box(0.2, h, 0.08, kraft ? bagKraft : bagDark, x, y + h / 2, z);
    box(0.12, h * 0.35, 0.01, M.cream, x, y + h * 0.5, z + 0.045); // label
    box(0.12, 0.012, 0.012, brass, x, y + h * 0.5 + h * 0.2, z + 0.05); // gold rule
    box(0.2, 0.025, 0.085, brass, x, y + h - 0.01, z); // crimp band
  };

  const cup = (x: number, y: number, z: number, s = 1) => {
    cyl(0.04 * s, 0.028 * s, 0.05 * s, M.ceramic, x, y + 0.025 * s, z, null, 14);
  };

  const TOP = 1.26; // counter surface height

  // ---------- counter ----------
  box(8, 1.1, 0.9, walnutBack, -4, 0.55, -5.55);

  // reeded walnut front (instanced: one draw call, per-reed colour variation)
  {
    const N = 78;
    const reeds = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.043, 0.043, 1.0, 10), fluteMat, N);
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    const tones = [0x6a4025, 0x5b3520, 0x744a2b, 0x4e2e1b];
    for (let i = 0; i < N; i++) {
      dummy.position.set(-7.8 + i * 0.1, 0.55, -5.07);
      dummy.updateMatrix();
      reeds.setMatrixAt(i, dummy.matrix);
      col.setHex(tones[(i * 7 + (i >> 2)) % tones.length]);
      reeds.setColorAt(i, col);
    }
    reeds.instanceMatrix.needsUpdate = true;
    if (reeds.instanceColor) reeds.instanceColor.needsUpdate = true;
    reeds.castShadow = true;
    reeds.receiveShadow = true;
    barRoot.add(reeds);
  }

  // brass dividers between reeded sections + end caps
  for (let k = 0; k < 6; k++) {
    box(0.03, 1.08, 0.08, brass, -8 + k * 1.6, 0.55, -5.05);
  }
  // brass inlay under the top and a dark recessed plinth
  box(8.0, 0.025, 0.07, brass, -4, 1.07, -5.04);
  box(8.0, 0.1, 0.05, graphite, -4, 0.05, -5.04);
  box(8.0, 0.015, 0.06, brass, -4, 0.105, -5.04);

  // marble top with a brass lip
  box(8.3, 0.16, 1.3, marble, -4, 1.18, -5.6);
  box(8.3, 0.02, 0.02, brass, -4, 1.1, -4.95);

  // glowing LED strips
  box(7.9, 0.03, 0.03, led, -4, 1.04, -5.02);
  box(7.9, 0.03, 0.03, led, -4, 0.02, -5.02);
  pointLight(0xffa640, 0.6, 3, -6, 0.9, -4.8);
  pointLight(0xffa640, 0.6, 3, -2, 0.9, -4.8);

  // brass foot rail + brackets
  cylR(0.022, 0.022, 8.0, brass, -4, 0.28, -4.8, 0, 0, Math.PI / 2, 16);
  for (let k = 0; k < 6; k++) {
    box(0.03, 0.03, 0.2, brass, -8 + k * 1.6, 0.28, -4.92);
  }

  // ---------- back wall ----------
  box(8.2, 2.7, 0.06, plaster, -4, 2.3, -6.93);

  // brass trim: crown line, base line and a vertical divider
  box(8.2, 0.03, 0.07, brass, -4, 3.65, -6.9);
  box(8.2, 0.02, 0.05, brass, -4, 0.96, -6.9);
  box(0.025, 1.95, 0.02, brass, -4.3, 2.675, -6.885);

  // marble backsplash behind the machines
  box(6.5, 0.7, 0.03, marble, -3.3, 1.35, -6.885);
  box(6.5, 0.02, 0.04, brass, -3.3, 1.71, -6.88);

  // warm wall-wash strip along the top
  box(7.9, 0.015, 0.02, led, -4, 3.58, -6.87);

  // glowing halo behind the logo
  const halo = new THREE.Mesh(
    new THREE.PlaneGeometry(4.6, 2.0),
    new THREE.MeshBasicMaterial({
      map: (() => {
        const t = new THREE.CanvasTexture(makeHaloCanvas());
        t.colorSpace = THREE.SRGBColorSpace;
        return t;
      })(),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  halo.position.set(-2.55, 2.65, -6.89);
  barRoot.add(halo);

  // logo
  const logo = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 1.6),
    canvasMaterial(makeLogoCanvas()),
  );
  logo.position.set(-2.55, 2.6, -6.88);
  barRoot.add(logo);

  // ---------- menu board ----------
  box(1.38, 1.98, 0.04, walnutPlain, -7.3, 2.2, -6.9);
  box(1.31, 1.91, 0.02, brass, -7.3, 2.2, -6.885); // brass inner frame
  const menu = new THREE.Mesh(
    new THREE.PlaneGeometry(1.24, 1.84),
    canvasMaterial(makeMenuCanvas(), false),
  );
  menu.position.set(-7.3, 2.2, -6.87);
  barRoot.add(menu);
  // brass picture light
  box(0.9, 0.03, 0.08, brass, -7.3, 3.28, -6.84);
  box(0.8, 0.01, 0.02, led, -7.3, 3.265, -6.82);

  // ---------- shelves with coffee bags ----------
  [1.75, 2.35, 2.95].forEach((y, row) => {
    box(2, 0.05, 0.4, M.wood, -5.5, y, -6.7);
    box(2, 0.012, 0.012, brass, -5.5, y + 0.03, -6.5); // brass front edge
    box(1.9, 0.02, 0.06, M.shelfGlow, -5.5, y - 0.04, -6.52);
    box(1.9, 0.015, 0.03, led, -5.5, y - 0.06, -6.5);

    if (row === 0) {
      for (let k = 0; k < 4; k++) coffeeBag(-6.2 + k * 0.28, y + 0.025, -6.7, 0.3, k === 1);
      plant(-5.1, y + 0.025, -6.62, 0.9);
      // glass jar of beans
      cyl(0.07, 0.07, 0.2, M.glass, -4.75, y + 0.125, -6.66, null, 14);
      cyl(0.06, 0.06, 0.14, bean, -4.75, y + 0.095, -6.66, null, 12);
      cyl(0.075, 0.075, 0.025, brass, -4.75, y + 0.235, -6.66, null, 14);
    } else if (row === 1) {
      for (let k = 0; k < 6; k++) coffeeBag(-6.3 + k * 0.26, y + 0.025, -6.7, 0.28 + (k % 2) * 0.04, k === 3);
      // cup stack
      for (let s = 0; s < 3; s++) cup(-4.7, y + 0.025 + s * 0.045, -6.66, 1);
    } else {
      for (let k = 0; k < 3; k++) coffeeBag(-5.95 + k * 0.28, y + 0.025, -6.7, 0.3, k === 2);
      plant(-5.0, y + 0.025, -6.62, 1, true);
    }
  });

  // ---------- espresso machine ----------
  const mx = -5.2;
  const mz = -5.85;
  box(1.5, 0.5, 0.6, graphite, mx, TOP + 0.25, mz);
  box(1.52, 0.04, 0.62, M.chrome, mx, TOP + 0.52, mz); // cup-warmer plate
  // brass corner posts + gallery rails around the cup warmer
  for (const sx of [-0.74, 0.74]) {
    box(0.02, 0.5, 0.02, brass, mx + sx, TOP + 0.25, -5.55);
  }
  cylR(0.008, 0.008, 1.5, brass, mx, TOP + 0.61, -5.58, 0, 0, Math.PI / 2, 8);
  cylR(0.008, 0.008, 1.5, brass, mx, TOP + 0.61, -6.12, 0, 0, Math.PI / 2, 8);
  for (const sx of [-0.74, 0.74]) {
    for (const sz of [-5.58, -6.12]) cyl(0.008, 0.008, 0.08, brass, mx + sx, TOP + 0.57, sz, null, 8);
  }
  // nameplate
  box(0.5, 0.05, 0.012, brass, mx, TOP + 0.12, -5.545);

  // pressure gauges
  for (const gx of [mx - 0.47, mx + 0.47]) {
    cylR(0.055, 0.055, 0.025, M.chrome, gx, TOP + 0.4, -5.54, Math.PI / 2, 0, 0, 24);
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.043, 24), gaugeFace);
    face.position.set(gx, TOP + 0.4, -5.5265);
    barRoot.add(face);
    const needle = box(0.004, 0.032, 0.002, M.black, gx + 0.006, TOP + 0.41, -5.524);
    needle.rotation.z = -0.7;
  }

  // group heads, portafilters, cups and drip tray
  box(1.4, 0.04, 0.3, M.chrome, mx, TOP + 0.03, -5.5); // drip tray
  for (let i = 0; i < 14; i++) {
    box(0.07, 0.006, 0.26, M.black, mx - 0.63 + i * 0.097, TOP + 0.055, -5.5); // grille bars
  }
  for (let i = 0; i < 2; i++) {
    const gx = mx - 0.25 + i * 0.5;
    cyl(0.065, 0.065, 0.08, M.chrome, gx, TOP + 0.38, -5.52, null, 16);
    cyl(0.055, 0.05, 0.04, graphite, gx, TOP + 0.31, -5.52, null, 16); // basket
    cylR(0.014, 0.014, 0.17, walnutPlain, gx, TOP + 0.31, -5.435, Math.PI / 2, 0, 0, 10); // handle
    cup(gx, TOP + 0.05, -5.52, 0.95);
  }

  // steam wands with black knobs
  for (const sx of [-0.66, 0.66]) {
    cyl(0.012, 0.012, 0.26, M.chrome, mx + sx, TOP + 0.28, -5.54, null, 8);
    cyl(0.022, 0.022, 0.04, M.black, mx + sx, TOP + 0.44, -5.54, null, 10);
  }

  // cups on the warmer
  for (let i = 0; i < 7; i++) {
    cup(mx - 0.6 + i * 0.2, TOP + 0.54, mz, 1.1);
  }

  // ---------- grinders ----------
  [-3.95, -3.5].forEach((x) => {
    box(0.26, 0.45, 0.3, graphite, x, TOP + 0.225, mz);
    cyl(0.135, 0.135, 0.012, brass, x, TOP + 0.45, mz, null, 18); // brass collar
    cyl(0.12, 0.09, 0.3, M.glass, x, TOP + 0.6, mz, null, 16);
    cyl(0.105, 0.08, 0.22, bean, x, TOP + 0.56, mz, null, 16);
    cyl(0.125, 0.125, 0.03, brass, x, TOP + 0.77, mz, null, 18); // brass lid
    blob(brass, 0.025, 0.025, 0.025, x, TOP + 0.8, mz);
    box(0.1, 0.1, 0.1, M.metal, x, TOP + 0.1, -5.68); // dosing spot
    box(0.12, 0.02, 0.01, brass, x, TOP + 0.3, -5.695); // badge
  });

  // ---------- left hoppers / tools ----------
  [-6.9, -6.55].forEach((x) => {
    box(0.28, 0.42, 0.3, graphite, x, TOP + 0.21, -6.1);
    cyl(0.09, 0.09, 0.2, M.glass, x, TOP + 0.52, -6.1, null, 14);
    cyl(0.08, 0.08, 0.14, bean, x, TOP + 0.49, -6.1, null, 14);
    cyl(0.095, 0.095, 0.025, brass, x, TOP + 0.635, -6.1, null, 14);
  });
  cyl(0.06, 0.055, 0.16, brass, -6.1, TOP + 0.08, -5.8, null, 14); // tool pot
  for (let i = 0; i < 4; i++) {
    cylR(0.008, 0.008, 0.2, M.chrome, -6.115 + i * 0.02, TOP + 0.2, -5.8, 0, 0, (i - 1.5) * 0.12, 6);
  }

  // milk pitchers
  for (const px2 of [-7.5, -7.3]) {
    cyl(0.045, 0.035, 0.11, M.chrome, px2, TOP + 0.055, -5.8, null, 14);
  }
  // bud vase with a stem
  cyl(0.035, 0.05, 0.14, M.ceramic, -7.75, TOP + 0.07, -5.3, null, 14);
  cylR(0.004, 0.004, 0.24, leaf, -7.75, TOP + 0.24, -5.3, 0, 0, 0.12, 5);
  blob(leafLight, 0.04, 0.025, 0.025, -7.72, TOP + 0.36, -5.3, 0.4);
  blob(leaf, 0.035, 0.022, 0.022, -7.78, TOP + 0.3, -5.3, -0.5);

  // pour-over station
  {
    const sx = -2.95;
    const sz = -5.8;
    const ringY = TOP + 0.24;
    cyl(0.1, 0.11, 0.02, brass, sx, TOP + 0.01, sz, null, 20); // base
    cyl(0.01, 0.01, 0.24, brass, sx - 0.07, TOP + 0.14, sz, null, 8); // post
    box(0.1, 0.014, 0.02, brass, sx - 0.02, ringY, sz); // arm
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.007, 8, 20), brass);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(sx + 0.03, ringY, sz);
    barRoot.add(ring);
    cyl(0.065, 0.02, 0.09, M.ceramic, sx + 0.03, ringY + 0.04, sz, null, 18); // dripper
    cyl(0.05, 0.07, 0.16, M.glass, sx + 0.03, TOP + 0.1, sz, null, 18); // server
    cyl(0.045, 0.06, 0.07, bean, sx + 0.03, TOP + 0.065, sz, null, 16); // brewed coffee
  }

  // ---------- pastry display ----------
  const px = -1.6;
  const pz = -5.7;
  box(1.9, 0.04, 0.6, marble, px, TOP + 0.02, pz); // marble base
  box(1.9, 0.72, 0.01, M.glass, px, TOP + 0.4, pz + 0.3); // front glass
  box(1.9, 0.72, 0.01, M.glass, px, TOP + 0.4, pz - 0.3); // back glass
  box(0.01, 0.72, 0.6, M.glass, px - 0.95, TOP + 0.4, pz);
  box(0.01, 0.72, 0.6, M.glass, px + 0.95, TOP + 0.4, pz);
  box(1.92, 0.025, 0.62, brass, px, TOP + 0.77, pz); // brass roof frame
  box(1.7, 0.02, 0.5, M.glass, px, TOP + 0.4, pz); // mid shelf
  for (const sx of [-0.95, 0.95]) {
    for (const sz of [-0.3, 0.3]) box(0.025, 0.74, 0.025, brass, px + sx, TOP + 0.39, pz + sz);
  }
  // interior LED strips
  box(1.8, 0.01, 0.02, M.warm, px, TOP + 0.75, pz + 0.26);
  box(1.8, 0.01, 0.02, M.warm, px, TOP + 0.75, pz - 0.26);

  // ---------- bakery items ----------
  const unitSphere = new THREE.SphereGeometry(1, 16, 10);
  const unitDome = new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2);

  const croA = mat(0xdc9a45, { roughness: 0.55 });
  const croB = mat(0xbf7a30, { roughness: 0.6 });
  const glazeMat = mat(0xeabc6e, { roughness: 0.25 });
  const doughMat = mat(0xcf8b3c, { roughness: 0.6 });
  const creamMat = mat(0xf3e3b5, { roughness: 0.4 });
  const jamMat = mat(0xa3262a, { roughness: 0.2 });
  const chocMat = mat(0x3a1d10, { roughness: 0.45 });
  const paperMat = mat(0xefe2c6, { roughness: 0.9 });
  const muffinTop = mat(0xb9772f, { roughness: 0.8 });
  const plateMat = mat(0xf4f1ea, { roughness: 0.35 });

  const mkGroup = (x: number, y: number, z: number, ry = 0, s = 1) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = ry;
    g.scale.setScalar(s);
    barRoot.add(g);
    return g;
  };

  const part = (
    g: THREE.Group,
    geo: THREE.BufferGeometry,
    material: THREE.Material,
    x: number,
    y: number,
    z: number,
    sx = 1,
    sy = 1,
    sz = 1,
    ry = 0,
  ) => {
    const m = new THREE.Mesh(geo, material);
    m.position.set(x, y, z);
    m.scale.set(sx, sy, sz);
    m.rotation.y = ry;
    m.castShadow = true;
    g.add(m);
    return m;
  };

  // plate / tray
  const plate = (x: number, y: number, z: number, r = 0.13) => {
    cyl(r, r * 0.92, 0.012, plateMat, x, y + 0.006, z, null, 28);
  };

  // croissant: stack of thin layered rings along a crescent
  const croissantAt = (x: number, y: number, z: number, ry = 0, s = 1) => {
    const g = mkGroup(x, y, z, ry, s);
    const N = 11;
    const span = 1.05;
    const R = 0.085;
    for (let i = 0; i < N; i++) {
      const t = -span + (2 * span * i) / (N - 1);
      const prof = Math.cos((t / span) * (Math.PI / 2));
      const k = 0.32 + 0.68 * Math.pow(prof, 0.8);
      const h = 0.032 * k + 0.008;
      part(
        g,
        unitSphere,
        i % 2 ? croA : croB,
        R * Math.sin(t),
        h,
        R * (1 - Math.cos(t)),
        0.019,
        h,
        0.042 * k + 0.006,
        -t,
      );
    }
    return g;
  };

  // muffin: pleated paper liner, mushroom top, chocolate chips
  const muffinAt = (x: number, y: number, z: number, s = 1) => {
    const g = mkGroup(x, y, z, 0, s);
    part(g, new THREE.CylinderGeometry(0.058, 0.043, 0.055, 16), paperMat, 0, 0.0275, 0);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const r = 0.0505;
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.05, 0.006), mat(0xcdbb98, { roughness: 0.9 }));
      m.position.set(Math.cos(a) * r, 0.027, Math.sin(a) * r);
      m.rotation.y = -a;
      g.add(m);
    }
    part(g, unitSphere, muffinTop, 0, 0.056, 0, 0.08, 0.026, 0.08);
    part(g, unitDome, muffinTop, 0, 0.056, 0, 0.066, 0.05, 0.066);
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4;
      const rr = 0.012 + (i % 4) * 0.012;
      const yy = 0.056 + Math.sqrt(Math.max(0, 1 - Math.pow(rr / 0.066, 2))) * 0.05;
      part(g, unitSphere, chocMat, Math.cos(a) * rr, yy, Math.sin(a) * rr, 0.008, 0.006, 0.008);
    }
    return g;
  };

  // glazed spiral roll (cinnamon / raisin swirl)
  const swirlAt = (x: number, y: number, z: number, s = 1) => {
    const g = mkGroup(x, y, z, 0, s);
    part(g, new THREE.CylinderGeometry(0.078, 0.078, 0.016, 24), glazeMat, 0, 0.008, 0);
    const pts: THREE.Vector3[] = [];
    const turns = 2.6;
    for (let i = 0; i <= 60; i++) {
      const u = i / 60;
      const a = u * turns * Math.PI * 2;
      const r = 0.01 + u * 0.058;
      pts.push(new THREE.Vector3(Math.cos(a) * r, 0.028, Math.sin(a) * r));
    }
    part(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.016, 8), doughMat, 0, 0, 0);
    // inner glaze highlights + raisins
    part(g, unitSphere, glazeMat, 0, 0.034, 0, 0.02, 0.012, 0.02);
    for (let i = 0; i < 5; i++) {
      const a = i * 1.3 + 0.4;
      const r = 0.03 + (i % 3) * 0.012;
      part(g, unitSphere, chocMat, Math.cos(a) * r, 0.04, Math.sin(a) * r, 0.007, 0.005, 0.007);
    }
    return g;
  };

  // square danish with cream and jam
  const danishAt = (x: number, y: number, z: number, ry = 0, s = 1) => {
    const g = mkGroup(x, y, z, ry, s);
    const layers = [0.15, 0.14, 0.13];
    layers.forEach((w, i) => {
      part(g, new THREE.BoxGeometry(w, 0.016, w), i % 2 ? croA : croB, 0, 0.008 + i * 0.016, 0, 1, 1, 1, i * 0.12);
    });
    // folded corner ridges
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      part(g, unitSphere, croA, Math.cos(a) * 0.05, 0.058, Math.sin(a) * 0.05, 0.025, 0.012, 0.025);
    }
    part(g, unitSphere, creamMat, 0, 0.062, 0, 0.034, 0.014, 0.034);
    part(g, unitSphere, jamMat, 0, 0.074, 0, 0.016, 0.01, 0.016);
    return g;
  };

  // ---- top shelf ----
  const yTop = TOP + 0.41;
  plate(px - 0.62, yTop, pz, 0.2);
  croissantAt(px - 0.72, yTop + 0.012, pz - 0.06, 0.2, 1);
  croissantAt(px - 0.52, yTop + 0.012, pz + 0.08, -0.25, 1);

  plate(px - 0.1, yTop, pz, 0.2);
  danishAt(px - 0.18, yTop + 0.012, pz - 0.05, 0.3, 1);
  danishAt(px + 0.0, yTop + 0.012, pz + 0.07, -0.2, 1);

  plate(px + 0.5, yTop, pz, 0.2);
  muffinAt(px + 0.42, yTop + 0.012, pz - 0.04);
  muffinAt(px + 0.6, yTop + 0.012, pz + 0.07);

  // ---- bottom shelf ----
  const yBot = TOP + 0.04;
  plate(px - 0.62, yBot, pz, 0.2);
  croissantAt(px - 0.76, yBot + 0.012, pz - 0.08, 0.1, 1);
  croissantAt(px - 0.58, yBot + 0.012, pz + 0.0, -0.1, 1);
  croissantAt(px - 0.5, yBot + 0.012, pz + 0.1, 0.35, 0.95);

  plate(px - 0.08, yBot, pz, 0.2);
  muffinAt(px - 0.16, yBot + 0.012, pz - 0.03);
  muffinAt(px + 0.02, yBot + 0.012, pz + 0.07);

  plate(px + 0.44, yBot, pz, 0.15);
  swirlAt(px + 0.44, yBot + 0.012, pz);
  plate(px + 0.76, yBot, pz, 0.15);
  swirlAt(px + 0.76, yBot + 0.012, pz, 0.95);

  pointLight(0xffc27a, 0.4, 2, px, TOP + 0.7, pz);

  // brass-framed sign
  box(0.54, 0.66, 0.03, brass, -0.35, TOP + 0.31, -5.955);
  box(0.5, 0.62, 0.04, graphite, -0.35, TOP + 0.31, -5.95);
  const chalk = new THREE.Mesh(
    new THREE.PlaneGeometry(0.44, 0.55),
    canvasMaterial(makeChalkCanvas(), false),
  );
  chalk.position.set(-0.35, TOP + 0.31, -5.925);
  barRoot.add(chalk);

  // ---------- bar stools ----------
  const ringGeo = new THREE.TorusGeometry(0.17, 0.012, 6, 24);
  for (let i = 0; i < 5; i++) {
    const x = -7.2 + i * 1.6;
    cyl(0.23, 0.22, 0.08, cognac, x, 0.8, -4.5, null, 28); // leather cushion
    cyl(0.235, 0.235, 0.03, walnutPlain, x, 0.745, -4.5, null, 28); // wood base
    cyl(0.236, 0.236, 0.008, brass, x, 0.728, -4.5, null, 28); // brass trim
    for (const [dx, dz] of [
      [-0.14, -0.1],
      [0.14, -0.1],
      [-0.14, 0.1],
      [0.14, 0.1],
    ]) {
      cyl(0.013, 0.01, 0.72, brass, x + dx, 0.37, -4.5 + dz, null, 8);
    }
    const ring = new THREE.Mesh(ringGeo, brass);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(x, 0.3, -4.5);
    ring.castShadow = true;
    barRoot.add(ring);
  }

  // ---------- brass pendant lights ----------
  const shadeGeo = new THREE.SphereGeometry(0.2, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2);
  const shadeMat = brass.clone();
  shadeMat.side = THREE.DoubleSide;
  [-6.2, -4, -1.8].forEach((x) => {
    cyl(0.006, 0.006, 1.0, M.black, x, 3.66, -5.4, null, 4); // cord
    cyl(0.03, 0.03, 0.04, brass, x, 3.16, -5.4, null, 10); // ceiling cap
    const shade = new THREE.Mesh(shadeGeo, shadeMat);
    shade.scale.y = 0.85;
    shade.position.set(x, 2.95, -5.4);
    shade.castShadow = true;
    barRoot.add(shade);
    cyl(0.205, 0.205, 0.012, brass, x, 2.95, -5.4, null, 28); // rim
    blob(led, 0.06, 0.06, 0.06, x, 2.88, -5.4); // glowing bulb
    pointLight(0xffb066, 0.7, 6, x, 2.7, -5.4);
  });
}