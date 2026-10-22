import * as THREE from 'three';
import { makeBuilders } from '../builders';
import { mat, type Materials } from '../materials';

// ---------- small helpers (private copies so this file stands alone) ----------

const SANS = '"Helvetica Neue", Arial, sans-serif';

function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function canvasMaterial(canvas: HTMLCanvasElement, transparent = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return new THREE.MeshBasicMaterial({ map: tex, transparent });
}

/** Black label with white text. Pass a price for the two-line pastry tags. */
function makeTagCanvas(name: string, price?: string) {
  const c = makeCanvas(256, 96);
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  ctx.fillStyle = '#0d0d0f';
  ctx.fillRect(0, 0, 256, 96);
  ctx.fillStyle = '#f4efe6';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  let size = price ? 36 : 30;
  ctx.font = `600 ${size}px ${SANS}`;
  while (ctx.measureText(name).width > 224 && size > 14) {
    size -= 2;
    ctx.font = `600 ${size}px ${SANS}`;
  }
  if (price) {
    ctx.fillText(name, 128, 30);
    ctx.font = `700 32px ${SANS}`;
    ctx.fillText(price, 128, 70);
  } else {
    ctx.fillText(name, 128, 48);
  }
  return c;
}

/** Things the bakery borrows from buildBar */
export interface BakeryDeps {
  M: Materials;
  TOP: number;
  brass: THREE.Material;
  bean: THREE.Material;
  pot: THREE.Material;
  leaf: THREE.Material;
  leafLight: THREE.Material;
  walnutPlain: THREE.Material;
  pointLight: (color: number, intensity: number, distance: number, x: number, y: number, z: number) => void;
}

export function buildBakeryCase(barRoot: THREE.Group, deps: BakeryDeps) {
  const { M, TOP, brass, bean, pot, leaf, leafLight, walnutPlain, pointLight } = deps;
  const { box, cyl } = makeBuilders(barRoot);

  const px = -1.6;
  const pz = -5.7;

  const frame = mat(0x0c0c0e, { roughness: 0.35, metalness: 0.55 });
  const ledWarm = new THREE.MeshBasicMaterial({ color: 0xffd7a0 });
  const steel = M.chrome;
  const paperWhite = mat(0xf6f3ec, { roughness: 0.95 });
  const tagBlack = mat(0x0d0d0f, { roughness: 0.6 });

  // tray surface height of each shelf: bottom, middle, top
  const ty = [TOP + 0.062, TOP + 0.372, TOP + 0.682];
  const roofTop = TOP + 1.03;

  // black plinth + roof
  box(1.96, 0.05, 0.66, frame, px, TOP + 0.025, pz);
  box(1.98, 0.05, 0.68, frame, px, TOP + 1.005, pz);

  // corner posts
  for (const sx of [-0.96, 0.96]) {
    for (const sz of [-0.31, 0.31]) {
      box(0.05, 0.93, 0.05, frame, px + sx, TOP + 0.515, pz + sz);
    }
  }

  // glass: front, back, both sides
  box(1.9, 0.93, 0.008, M.glass, px, TOP + 0.515, pz + 0.31);
  box(1.9, 0.93, 0.008, M.glass, px, TOP + 0.515, pz - 0.31);
  box(0.008, 0.93, 0.6, M.glass, px - 0.96, TOP + 0.515, pz);
  box(0.008, 0.93, 0.6, M.glass, px + 0.96, TOP + 0.515, pz);

  // glowing strips under the roof
  box(1.8, 0.008, 0.02, ledWarm, px, TOP + 0.968, pz + 0.25);
  box(1.8, 0.008, 0.02, ledWarm, px, TOP + 0.968, pz - 0.25);

  // shelves: glass + black front rail + LED strips + two steel trays with white paper
  const trayCx = [px - 0.46, px + 0.46];
  ty.forEach((y, i) => {
    if (i > 0) {
      box(1.88, 0.012, 0.58, M.glass, px, y - 0.018, pz);
      box(1.92, 0.035, 0.03, frame, px, y - 0.035, pz + 0.3);
      box(1.8, 0.008, 0.02, ledWarm, px, y - 0.062, pz + 0.25);
      box(1.8, 0.008, 0.02, ledWarm, px, y - 0.062, pz - 0.25);
    }
    for (const cx of trayCx) {
      box(0.86, 0.012, 0.46, steel, cx, y - 0.006, pz);
      box(0.8, 0.004, 0.4, paperWhite, cx, y + 0.002, pz);
    }
  });

  // ---------- pastry materials ----------
  const unitSphere = new THREE.SphereGeometry(1, 16, 10);
  const unitDome = new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2);

  const croA = mat(0xd48a35, { roughness: 0.35 });
  const croB = mat(0xa8601f, { roughness: 0.4 });
  const croC = mat(0xe5a850, { roughness: 0.3 });
  const croDark = mat(0x7a4119, { roughness: 0.4 });
  const chocMat = mat(0x2a130a, { roughness: 0.4 });
  const paperMat = mat(0xeee3cb, { roughness: 0.9 });
  const pleatMat = mat(0xcdbb98, { roughness: 0.9 });

  const topBlue = mat(0xe9d3a4, { roughness: 0.8 });
  const crumbWhite = mat(0xf8efd9, { roughness: 0.7 });
  const crumbCream = mat(0xf0dcae, { roughness: 0.7 });
  const berry = mat(0x2f3470, { roughness: 0.35 });

  const topVanilla = mat(0xc88b45, { roughness: 0.8 });
  const crumbTan = mat(0xdcae6a, { roughness: 0.75 });
  const crumbLight = mat(0xe9c98c, { roughness: 0.75 });

  const rollDough = mat(0xe9c58c, { roughness: 0.6 });
  const rollSwirl = mat(0xa25a28, { roughness: 0.45 });
  const rollSwirl2 = mat(0xe6bb78, { roughness: 0.55 });
  const glazeWhite = mat(0xf7f1e4, { roughness: 0.25 });

  const danishGold = mat(0xd99a3c, { roughness: 0.3 });
  const cheeseMat = mat(0xf0d98a, { roughness: 0.35 });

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

  // ---------- croissant ----------
  const croissantAt = (x: number, y: number, z: number, ry = 0, s = 1) => {
    const g = mkGroup(x, y, z, ry, s);
    const N = 13;
    const span = 1.1;
    const R = 0.09;
    const mats = [croA, croB, croC];
    for (let i = 0; i < N; i++) {
      const t = -span + (2 * span * i) / (N - 1);
      const prof = Math.cos((t / span) * (Math.PI / 2));
      const k = 0.3 + 0.7 * Math.pow(prof, 0.8);
      const h = 0.03 * k + 0.008;
      part(g, unitSphere, mats[i % 3], R * Math.sin(t), h, R * (1 - Math.cos(t)), 0.017, h, 0.04 * k + 0.006, -t);
    }
    return g;
  };

  // ---------- pain au chocolat ----------
  const painAt = (x: number, y: number, z: number, ry = 0, s = 1) => {
    const g = mkGroup(x, y, z, ry, s);
    const N = 9;
    const mats = [croB, croA, croDark];
    for (let i = 0; i < N; i++) {
      const u = -1 + (2 * i) / (N - 1);
      const k = 0.75 + 0.25 * Math.cos((u * Math.PI) / 2);
      const h = 0.042 * k;
      part(g, unitSphere, mats[i % 3], u * 0.1, h, 0, 0.02, h, 0.052 * k);
    }
    // chocolate peeking out of both ends
    for (const sx of [-1, 1]) {
      part(g, unitSphere, chocMat, sx * 0.118, 0.034, 0, 0.012, 0.022, 0.03);
    }
    // glossy top ridge
    part(g, unitSphere, croC, 0, 0.05, 0, 0.1, 0.012, 0.03);
    return g;
  };

  // ---------- muffin (blueberry crumble / vanilla crumble) ----------
  const muffinAt = (x: number, y: number, z: number, kind: 'blueberry' | 'vanilla', s = 1) => {
    const g = mkGroup(x, y, z, 0, s);
    part(g, new THREE.CylinderGeometry(0.058, 0.04, 0.07, 20), paperMat, 0, 0.035, 0);

    // pleats on the paper liner (leaning outward with the cone)
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.068, 0.006), pleatMat);
      m.rotation.order = 'YXZ';
      m.rotation.set(0, -a, -0.25);
      m.position.set(Math.cos(a) * 0.0495, 0.035, Math.sin(a) * 0.0495);
      g.add(m);
    }

    const topMat = kind === 'blueberry' ? topBlue : topVanilla;
    const crumbs = kind === 'blueberry' ? [crumbWhite, crumbCream] : [crumbTan, crumbLight];

    // mushroom top
    part(g, unitSphere, topMat, 0, 0.07, 0, 0.082, 0.03, 0.082);
    part(g, unitDome, topMat, 0, 0.072, 0, 0.068, 0.055, 0.068);

    // crumble spread on a golden-angle disc
    const C = kind === 'blueberry' ? 26 : 34;
    for (let i = 0; i < C; i++) {
      const a = i * 2.4;
      const rr = Math.sqrt((i + 0.5) / C) * 0.066;
      const yy = 0.072 + Math.sqrt(Math.max(0, 1 - Math.pow(rr / 0.068, 2))) * 0.055;
      const sz = 0.012 + (i % 3) * 0.003;
      part(g, unitSphere, crumbs[i % 2], Math.cos(a) * rr, yy, Math.sin(a) * rr, sz, 0.009, sz);
    }
    if (kind === 'blueberry') {
      for (let i = 0; i < 6; i++) {
        const a = i * 1.1 + 0.3;
        const rr = 0.018 + (i % 3) * 0.016;
        const yy = 0.072 + Math.sqrt(Math.max(0, 1 - Math.pow(rr / 0.068, 2))) * 0.055;
        part(g, unitSphere, berry, Math.cos(a) * rr, yy + 0.004, Math.sin(a) * rr, 0.01, 0.008, 0.01);
      }
    } else {
      // crumble spilling over the edge
      for (let i = 0; i < 10; i++) {
        const a = i * 0.63;
        part(g, unitSphere, crumbs[i % 2], Math.cos(a) * 0.078, 0.072, Math.sin(a) * 0.078, 0.012, 0.01, 0.012);
      }
    }
    return g;
  };

  // ---------- cinnamon roll ----------
  const spiralPts = (phase: number) => {
    const pts: THREE.Vector3[] = [];
    const turns = 2.4;
    for (let i = 0; i <= 70; i++) {
      const u = i / 70;
      const a = u * turns * Math.PI * 2 + phase;
      const r = 0.012 + u * 0.056;
      pts.push(new THREE.Vector3(Math.cos(a) * r, 0.064, Math.sin(a) * r));
    }
    return pts;
  };

  const rollAt = (x: number, y: number, z: number, s = 1) => {
    const g = mkGroup(x, y, z, 0, s);
    part(g, new THREE.CylinderGeometry(0.075, 0.078, 0.06, 28), rollDough, 0, 0.03, 0);
    part(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spiralPts(0)), 140, 0.012, 8), rollSwirl, 0, 0, 0);
    part(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spiralPts(Math.PI)), 140, 0.011, 8), rollSwirl2, 0, 0, 0);

    // icing drips running down the sides
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      const len = 0.022 + (i % 3) * 0.01;
      part(g, unitSphere, glazeWhite, Math.cos(a) * 0.077, 0.058 - len * 0.5, Math.sin(a) * 0.077, 0.012, len, 0.012);
    }
    // drizzle on top
    let dx = -0.05;
    for (let i = 0; i < 11; i++) {
      const dz = Math.sin(i * 1.7) * 0.03;
      part(g, unitSphere, glazeWhite, dx, 0.077, dz, 0.016, 0.007, 0.01, i * 0.6);
      dx += 0.01;
    }
    return g;
  };

  // ---------- cheese danish ----------
  const danishAt = (x: number, y: number, z: number, ry = 0, s = 1) => {
    const g = mkGroup(x, y, z, ry, s);
    part(g, unitSphere, danishGold, 0, 0.035, 0, 0.135, 0.04, 0.075);
    // criss-cross braid
    for (let i = 0; i < 8; i++) {
      const u = -1 + (2 * i) / 7;
      part(g, unitSphere, i % 2 ? croA : croB, u * 0.085, 0.062, 0, 0.026, 0.02, 0.07, i % 2 ? 0.6 : -0.6);
    }
    part(g, unitSphere, cheeseMat, 0, 0.078, 0, 0.075, 0.014, 0.022);
    return g;
  };

  // ---------- tray contents + price tags ----------
  const tagAt = (cx: number, y: number, name: string, price: string) => {
    box(0.17, 0.068, 0.01, tagBlack, cx, y + 0.038, pz + 0.19);
    const t = new THREE.Mesh(
      new THREE.PlaneGeometry(0.16, 0.06),
      canvasMaterial(makeTagCanvas(name, price), false),
    );
    t.position.set(cx, y + 0.038, pz + 0.196);
    barRoot.add(t);
  };

  const [cL, cR] = trayCx;

  // top shelf: croissants | blueberry muffins
  {
    const y = ty[2] + 0.004;
    croissantAt(cL - 0.15, y, pz - 0.05, 0.15, 1.5);
    croissantAt(cL + 0.15, y, pz - 0.04, -0.1, 1.55);
    muffinAt(cR - 0.2, y, pz - 0.04, 'blueberry', 1.25);
    muffinAt(cR + 0.2, y, pz - 0.04, 'blueberry', 1.25);
    tagAt(cL, ty[2], 'Croissant', '$2.50');
    tagAt(cR, ty[2], 'Blueberry Muffin', '$3.00');
  }
  // middle shelf: pain au chocolat | cinnamon rolls
  {
    const y = ty[1] + 0.004;
    painAt(cL - 0.16, y, pz - 0.05, 0.2, 1.25);
    painAt(cL + 0.16, y, pz - 0.04, -0.15, 1.25);
    rollAt(cR - 0.2, y, pz - 0.04, 1.2);
    rollAt(cR + 0.2, y, pz - 0.04, 1.2);
    tagAt(cL, ty[1], 'Pain au Chocolat', '$2.75');
    tagAt(cR, ty[1], 'Cinnamon Roll', '$3.50');
  }
  // bottom shelf: cheese danish | vanilla muffins
  {
    const y = ty[0] + 0.004;
    danishAt(cL - 0.18, y, pz - 0.05, 0.25, 1.15);
    danishAt(cL + 0.18, y, pz - 0.04, -0.2, 1.15);
    muffinAt(cR - 0.2, y, pz - 0.04, 'vanilla', 1.25);
    muffinAt(cR + 0.2, y, pz - 0.04, 'vanilla', 1.25);
    tagAt(cL, ty[0], 'Cheese Danish', '$3.00');
    tagAt(cR, ty[0], 'Vanilla Muffin', '$2.75');
  }

  // ---------- jars + plant on top of the case ----------
  const jar = (x: number, label: string | null, fill: THREE.Material, topFill?: THREE.Material) => {
    cyl(0.07, 0.07, 0.17, M.glass, x, roofTop + 0.085, pz, null, 18);
    cyl(0.064, 0.064, 0.1, fill, x, roofTop + 0.055, pz, null, 16);
    if (topFill) cyl(0.064, 0.064, 0.05, topFill, x, roofTop + 0.13, pz, null, 16);
    cyl(0.074, 0.074, 0.028, M.black, x, roofTop + 0.184, pz, null, 18); // lid
    if (label) {
      const l = new THREE.Mesh(
        new THREE.PlaneGeometry(0.075, 0.028),
        canvasMaterial(makeTagCanvas(label), false),
      );
      l.position.set(x, roofTop + 0.08, pz + 0.0715);
      barRoot.add(l);
    }
  };

  const flour = mat(0xf2eee6, { roughness: 0.9 });
  const brownSugar = mat(0x7a5230, { roughness: 0.95 });
  const whiteSugar = mat(0xf0e8d8, { roughness: 0.9 });
  const chips = mat(0x24120a, { roughness: 0.6 });

  // flour jar (wide, wooden lid, no label)
  cyl(0.085, 0.085, 0.13, M.glass, px - 0.78, roofTop + 0.065, pz, null, 18);
  cyl(0.079, 0.079, 0.1, flour, px - 0.78, roofTop + 0.055, pz, null, 16);
  cyl(0.088, 0.088, 0.022, walnutPlain, px - 0.78, roofTop + 0.141, pz, null, 18);
  cyl(0.089, 0.089, 0.006, brass, px - 0.78, roofTop + 0.128, pz, null, 18);

  jar(px - 0.5, 'COFFEE BEANS', bean);
  jar(px - 0.22, 'BROWN SUGAR', brownSugar, whiteSugar);
  jar(px + 0.06, 'CHOCOLATE CHIPS', chips, whiteSugar);

  // leafy plant in a white pot
  {
    const potX = px + 0.62;
    const baseY = roofTop + 0.11;
    cyl(0.075, 0.06, 0.11, pot, potX, roofTop + 0.055, pz, null, 20);
    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4;
      const lean = 0.2 + (i % 4) * 0.22;
      const len = 0.13 + (i % 5) * 0.025;
      const dir = new THREE.Vector3(Math.sin(lean) * Math.cos(a), Math.cos(lean), Math.sin(lean) * Math.sin(a));
      const m = new THREE.Mesh(unitSphere, i % 2 ? leaf : leafLight);
      m.scale.set(0.04, len / 2, 0.008);
      m.quaternion.setFromUnitVectors(up, dir);
      m.position.set(potX + dir.x * len * 0.5, baseY + dir.y * len * 0.5, pz + dir.z * len * 0.5);
      m.castShadow = true;
      barRoot.add(m);
    }
  }

  // warm light inside the case
  pointLight(0xffc27a, 0.5, 2.2, px, TOP + 0.5, pz + 0.05);
}