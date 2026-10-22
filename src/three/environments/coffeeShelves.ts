/**
 * coffeeShelves.ts
 * ---------------------------------------------------------------------------
 * Built-in wooden shelf unit for the left side of the bar's back wall.
 *
 * LAYOUT (looking at the wall from the front)
 *
 *   x: -8.05 ───────────────────────────────► -4.75     (3.3 m wide)
 *   y:  3.50  ┌────┬────┬────┬────┬────┐  top row     (5 cells)
 *             │ 🪴 │jars│kettle│cups│cone│
 *       2.90  ├────┴──┬─┴────┴─┬──┴────┤
 *             │ bags  │ cups,  │bottles│  middle row  (3 cells)
 *       2.30  ├────┬──┴─┬────┬─┴──┬────┤
 *             │glass│bags│cups│pour│ 🪴 │  bottom row  (5 cells)
 *       1.70  └────┴────┴────┴────┴────┘
 *
 * The three rows are staggered (5 - 3 - 5 cells) like the reference photo.
 *
 * HOW THE FILE IS ORGANISED
 *   1. Canvas helpers  : wood grain, glow, bag labels, bottle labels
 *   2. buildCoffeeShelves():
 *        a. constants and materials
 *        b. small mesh helpers
 *        c. item builders (bag, jar, cup, kettle, plant ...)
 *        d. the wooden structure (boards, dividers, LED strips)
 *        e. filling every cell, row by row
 *
 * All positions are in the bar's local space (they are added to `barRoot`).
 * Every item builder takes (x, floor, z): x/z is the centre of the item and
 * `floor` is the y of the surface it stands on; the item is built upwards.
 */

import * as THREE from 'three';
import { makeBuilders } from '../builders';
import { mat, type Materials } from '../materials';

// ============================================================================
// 1. CANVAS HELPERS
// ============================================================================

const SANS = '"Helvetica Neue", Arial, sans-serif';

/** Plain DOM canvas of the given size. */
function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

/** Unlit material that shows a canvas as a texture (used for labels). */
function canvasMaterial(canvas: HTMLCanvasElement, transparent = false) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return new THREE.MeshBasicMaterial({ map: tex, transparent });
}

/**
 * Warm oak grain texture.
 * @param vertical true  = grain runs up/down (back panel, dividers, end panels)
 *                 false = grain runs left/right (the horizontal boards)
 */
function makeWoodTexture(vertical: boolean): THREE.CanvasTexture {
  const S = 512;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(c);

  // base colour: medium warm oak
  ctx.fillStyle = '#a06a38';
  ctx.fillRect(0, 0, S, S);

  // broad light/dark tone bands so the wood is not flat
  for (let i = 0; i < 14; i++) {
    const p = Math.random() * S;
    const w = 20 + Math.random() * 60;
    ctx.fillStyle = Math.random() < 0.5 ? 'rgba(70,38,16,0.10)' : 'rgba(210,150,90,0.10)';
    if (vertical) ctx.fillRect(p, 0, w, S);
    else ctx.fillRect(0, p, S, w);
  }

  // fine grain lines with a little waviness
  for (let i = 0; i < 420; i++) {
    const p = Math.random() * S;
    const a = 0.05 + Math.random() * 0.14;
    ctx.strokeStyle = Math.random() < 0.6 ? `rgba(60,30,12,${a})` : `rgba(230,170,110,${a})`;
    ctx.lineWidth = 0.6 + Math.random() * 1.8;
    const wob = (Math.random() - 0.5) * 10;
    ctx.beginPath();
    if (vertical) {
      ctx.moveTo(p, 0);
      ctx.quadraticCurveTo(p + wob, S / 2, p, S);
    } else {
      ctx.moveTo(0, p);
      ctx.quadraticCurveTo(S / 2, p + wob, S, p);
    }
    ctx.stroke();
  }

  // thin dark seams between planks (vertical wood only)
  if (vertical) {
    ctx.fillStyle = 'rgba(40,20,8,0.35)';
    for (let x = 128; x < S; x += 128) ctx.fillRect(x - 1, 0, 2, S);
  }

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Soft warm gradient (bright at the top, fading down): the LED wash on the wood. */
function makeGlowCanvas() {
  const c = makeCanvas(64, 128);
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, 'rgba(255,175,80,0.55)');
  g.addColorStop(0.35, 'rgba(255,150,60,0.18)');
  g.addColorStop(1, 'rgba(255,140,50,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 128);
  return c;
}

/**
 * Label for a coffee bag: coloured panel, bold name, small sub line, bean icon.
 * @param title e.g. "ETHIOPIA SIDAMO" (split over two lines at the space)
 * @param sub   small text under the name
 * @param kraft true = cream label for a kraft bag, false = dark label for a black bag
 */
function makeBagLabelCanvas(title: string, sub: string, kraft: boolean) {
  const W = 256;
  const H = 320;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  if (!ctx) return c;

  const bg = kraft ? '#efe4cc' : '#1d1b18';
  const fg = kraft ? '#2b2118' : '#f1ece0';

  // panel + thin inner border
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = fg;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 2;
  ctx.strokeRect(10, 10, W - 20, H - 20);
  ctx.globalAlpha = 1;

  // name: one line per word, shrunk until the widest line fits
  const lines = title.split(' ');
  let size = 52;
  ctx.font = `700 ${size}px ${SANS}`;
  while (Math.max(...lines.map((l) => ctx.measureText(l).width)) > W - 50 && size > 16) {
    size -= 2;
    ctx.font = `700 ${size}px ${SANS}`;
  }
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const lineH = size * 1.1;
  const y0 = 120 - ((lines.length - 1) * lineH) / 2;
  lines.forEach((l, i) => ctx.fillText(l, W / 2, y0 + i * lineH));

  // sub line
  ctx.font = `400 22px ${SANS}`;
  ctx.fillText(sub, W / 2, 205);

  // coffee-bean icon (ellipse + centre curve)
  ctx.save();
  ctx.translate(W / 2, 262);
  ctx.rotate(0.5);
  ctx.strokeStyle = fg;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 0, 14, 22, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -20);
  ctx.quadraticCurveTo(8, 0, 0, 20);
  ctx.stroke();
  ctx.restore();

  return c;
}

/** Label for a syrup bottle: black with a thin gold border and white text. */
function makeBottleLabelCanvas(text: string) {
  const W = 128;
  const H = 192;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  ctx.fillStyle = '#111111';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#d9b26a';
  ctx.lineWidth = 3;
  ctx.strokeRect(6, 6, W - 12, H - 12);

  // shrink the text until it fits inside the border
  let size = 30;
  ctx.font = `700 ${size}px ${SANS}`;
  while (ctx.measureText(text).width > W - 24 && size > 12) {
    size -= 2;
    ctx.font = `700 ${size}px ${SANS}`;
  }
  ctx.fillStyle = '#f4efe6';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, W / 2, H / 2);
  return c;
}

// ============================================================================
// 2. THE SHELF UNIT
// ============================================================================

/** Things the shelves borrow from buildBar() */
export interface CoffeeShelfDeps {
  M: Materials; // shared scene materials (glass, chrome, ceramic, black ...)
  bean: THREE.Material; // dark coffee-bean material
  pot: THREE.Material; // white plant-pot material
  leaf: THREE.Material; // dark green leaf
  leafLight: THREE.Material; // light green leaf
  led: THREE.Material; // glowing warm LED material
}

export function buildCoffeeShelves(barRoot: THREE.Group, deps: CoffeeShelfDeps) {
  const { M, bean, pot, leaf, leafLight, led } = deps;
  const { box, cyl } = makeBuilders(barRoot);

  // --------------------------------------------------------------------------
  // a. CONSTANTS  (change these to resize / move the whole unit)
  // --------------------------------------------------------------------------
  const X_LEFT = -8.05; // left edge of the unit
  const X_RIGHT = -4.75; // right edge (the menu board starts just after)
  const W = X_RIGHT - X_LEFT; // total width
  const CX = (X_LEFT + X_RIGHT) / 2; // centre x

  const BOARD_Y = [1.7, 2.3, 2.9, 3.5]; // centre height of the 4 horizontal boards
  const BOARD_T = 0.04; // board thickness
  const SIDE_T = 0.04; // end-panel thickness
  const DIV_T = 0.03; // vertical divider thickness
  const DEPTH = 0.4; // how deep the unit is
  const Z_C = -6.7; // z centre of boards / dividers
  const Z_BACK = -6.9; // wall surface
  const Z_FRONT = Z_BACK + DEPTH; // front edge of the boards
  const Z_ITEM = -6.68; // default z for items standing on a shelf

  const PANEL_H = BOARD_Y[3] - BOARD_Y[0] + BOARD_T; // full height of the unit
  const PANEL_CY = (BOARD_Y[3] + BOARD_Y[0]) / 2; // centre height of the unit
  const ROW_H = BOARD_Y[1] - BOARD_Y[0] - BOARD_T; // clear height inside a row

  const INNER_L = X_LEFT + SIDE_T; // inside left edge
  const INNER_R = X_RIGHT - SIDE_T; // inside right edge
  const INNER_W = INNER_R - INNER_L;

  /** Y of the surface items stand on, per row: [bottom, middle, top]. */
  const FLOOR = [0, 1, 2].map((r) => BOARD_Y[r] + BOARD_T / 2);
  /** Y of the underside of the board above each row. */
  const CEIL = [0, 1, 2].map((r) => BOARD_Y[r + 1] - BOARD_T / 2);

  /**
   * Split the inside width into `n` equal cells.
   * Each cell has its left edge x0, centre cx and width w.
   */
  const cellsFor = (n: number) => {
    const w = INNER_W / n;
    return Array.from({ length: n }, (_, i) => ({
      x0: INNER_L + i * w,
      cx: INNER_L + (i + 0.5) * w,
      w,
    }));
  };
  /** Cells per row: bottom = 5, middle = 3, top = 5 (staggered like the photo). */
  const ROW_CELLS = [cellsFor(5), cellsFor(3), cellsFor(5)];

  // --------------------------------------------------------------------------
  // a. MATERIALS
  // --------------------------------------------------------------------------
  // wood: horizontal grain for boards, vertical grain for everything upright
  const woodBoard = new THREE.MeshStandardMaterial({ map: makeWoodTexture(false), roughness: 0.55 });
  const woodUpright = new THREE.MeshStandardMaterial({ map: makeWoodTexture(true), roughness: 0.6 });

  // warm gradient wash on the back panel under each LED strip
  const glowTex = new THREE.CanvasTexture(makeGlowCanvas());
  glowTex.colorSpace = THREE.SRGBColorSpace;
  const glowMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const bagBlack = mat(0x17140f, { roughness: 0.85 });
  const bagKraft = mat(0xb08a5a, { roughness: 0.9 });
  const bagKraftDark = mat(0x8f6c42, { roughness: 0.9 }); // crimped top of kraft bags
  const bagBlackDark = mat(0x0c0a08, { roughness: 0.9 }); // crimped top of black bags
  const woodLid = mat(0xc89a5a, { roughness: 0.6 }); // light wood lids / collars
  const coffeeDark = mat(0x2a170c, { roughness: 0.4 }); // brewed coffee
  const canisterBlack = mat(0x151515, { roughness: 0.35, metalness: 0.5 });
  const canisterCream = mat(0xe9dcc2, { roughness: 0.5, metalness: 0.2 });
  // amber glass for the syrup bottles (translucent)
  const amber = new THREE.MeshStandardMaterial({
    color: 0x7a4510,
    roughness: 0.15,
    transparent: true,
    opacity: 0.92,
  });

  // --------------------------------------------------------------------------
  // b. SMALL MESH HELPERS
  // --------------------------------------------------------------------------
  const unitSphere = new THREE.SphereGeometry(1, 12, 8); // shared by every ellipsoid

  /** Add any geometry to the bar at a position / rotation. */
  const mesh = (
    geo: THREE.BufferGeometry,
    material: THREE.Material,
    x: number,
    y: number,
    z: number,
    rx = 0,
    ry = 0,
    rz = 0,
  ) => {
    const m = new THREE.Mesh(geo, material);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.castShadow = true;
    barRoot.add(m);
    return m;
  };

  /** Squashed / stretched sphere (leaves, bowls, knobs). */
  const ell = (
    material: THREE.Material,
    sx: number,
    sy: number,
    sz: number,
    x: number,
    y: number,
    z: number,
    rz = 0,
  ) => {
    const m = mesh(unitSphere, material, x, y, z, 0, 0, rz);
    m.scale.set(sx, sy, sz);
    return m;
  };

  /** Cylinder with free rotation (the shared `cyl` helper can only stand upright). */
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
    seg = 12,
  ) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg), material, x, y, z, rx, ry, rz);

  /**
   * Half-ring handle that bulges to the right (+x), used on cups, mugs,
   * kettle and press. (x, y) is the centre of the ring.
   */
  const handle = (material: THREE.Material, r: number, tube: number, x: number, y: number, z: number) =>
    mesh(new THREE.TorusGeometry(r, tube, 8, 16, Math.PI), material, x, y, z, 0, 0, -Math.PI / 2);

  /** Flat plane showing a canvas (labels glued onto bags and bottles). */
  const labelPlane = (canvas: HTMLCanvasElement, w: number, h: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), canvasMaterial(canvas));
    m.position.set(x, y, z);
    barRoot.add(m);
    return m;
  };

  // --------------------------------------------------------------------------
  // c. ITEM BUILDERS
  // --------------------------------------------------------------------------

  /**
   * Coffee bag: box body, crimped top, optional printed label.
   * @param kraft  true = brown kraft paper, false = black bag
   * @param title  label name; null = plain bag (used for the bags behind)
   * @param sub    small label text
   * @param h      bag height
   */
  const bag = (
    x: number,
    floor: number,
    z: number,
    kraft: boolean,
    title: string | null = null,
    sub = '',
    h = 0.34,
  ) => {
    const w = 0.2; // bag width
    // main body
    box(w, h, 0.08, kraft ? bagKraft : bagBlack, x, floor + h / 2, z);
    // crimped top band
    box(w * 0.94, 0.03, 0.085, kraft ? bagKraftDark : bagBlackDark, x, floor + h - 0.015, z);
    // printed label on the front face (only for the front bags)
    if (title) {
      labelPlane(makeBagLabelCanvas(title, sub, kraft), 0.13, 0.163, x, floor + h * 0.44, z + 0.0405);
    }
  };

  /** Glass jar full of beans with a light wooden lid. `s` scales the whole jar. */
  const jar = (x: number, floor: number, z: number, s = 1) => {
    cyl(0.06 * s, 0.06 * s, 0.15 * s, M.glass, x, floor + 0.075 * s, z, null, 16); // glass
    cyl(0.054 * s, 0.054 * s, 0.12 * s, bean, x, floor + 0.062 * s, z, null, 14); // beans
    cyl(0.062 * s, 0.062 * s, 0.025 * s, woodLid, x, floor + 0.1625 * s, z, null, 16); // lid
  };

  /** Cup standing on a saucer (white ceramic) with a handle on the right. */
  const cupSet = (x: number, floor: number, z: number, s = 1) => {
    cyl(0.075 * s, 0.065 * s, 0.008 * s, M.ceramic, x, floor + 0.004 * s, z, null, 20); // saucer
    cyl(0.045 * s, 0.032 * s, 0.055 * s, M.ceramic, x, floor + 0.0355 * s, z, null, 16); // cup
    handle(M.ceramic, 0.02 * s, 0.006 * s, x + 0.043 * s, floor + 0.037 * s, z); // handle
  };

  /** `count` cup-and-saucer sets stacked on top of each other. */
  const cupStack = (x: number, floor: number, z: number, count: number, s = 1) => {
    for (let i = 0; i < count; i++) cupSet(x, floor + i * 0.034 * s, z, s);
  };

  /** Tall white mug with a handle. */
  const mug = (x: number, floor: number, z: number) => {
    cyl(0.048, 0.044, 0.1, M.ceramic, x, floor + 0.05, z, null, 18);
    handle(M.ceramic, 0.035, 0.008, x + 0.047, floor + 0.055, z);
  };

  /** Small glass cup on a white saucer. `s` scales it. */
  const glassCup = (x: number, floor: number, z: number, s = 1) => {
    cyl(0.06 * s, 0.052 * s, 0.008 * s, M.ceramic, x, floor + 0.004 * s, z, null, 18); // saucer
    cyl(0.035 * s, 0.028 * s, 0.055 * s, M.glass, x, floor + 0.0355 * s, z, null, 14); // cup
    handle(M.glass, 0.018 * s, 0.005 * s, x + 0.034 * s, floor + 0.036 * s, z);
  };

  /** Cup with a white ceramic pour-over cone sitting on top. */
  const cupWithDripper = (x: number, floor: number, z: number) => {
    cupSet(x, floor, z, 1);
    cyl(0.05, 0.02, 0.05, M.ceramic, x, floor + 0.08, z, null, 16); // cone
    cyl(0.055, 0.055, 0.008, M.ceramic, x, floor + 0.107, z, null, 16); // rim
  };

  /** Empty glass pour-over cone on its own. */
  const glassCone = (x: number, floor: number, z: number) => {
    cyl(0.065, 0.02, 0.075, M.glass, x, floor + 0.0375, z, null, 16);
    cyl(0.068, 0.068, 0.008, M.glass, x, floor + 0.078, z, null, 16); // rim
  };

  /** Glass server with a pour-over cone on top and a little coffee inside. */
  const pourOver = (x: number, floor: number, z: number, coneMat: THREE.Material) => {
    cyl(0.05, 0.07, 0.12, M.glass, x, floor + 0.06, z, null, 18); // glass server
    cyl(0.045, 0.06, 0.05, coffeeDark, x, floor + 0.03, z, null, 16); // brewed coffee
    handle(M.black, 0.04, 0.007, x + 0.065, floor + 0.06, z); // handle
    cyl(0.07, 0.02, 0.075, coneMat, x, floor + 0.1575, z, null, 18); // cone
    cyl(0.073, 0.073, 0.008, coneMat, x, floor + 0.2, z, null, 18); // cone rim
  };

  /** Hourglass-shaped glass carafe with a wooden collar. */
  const carafe = (x: number, floor: number, z: number) => {
    cyl(0.03, 0.07, 0.11, M.glass, x, floor + 0.055, z, null, 18); // lower cone
    cyl(0.065, 0.03, 0.09, M.glass, x, floor + 0.155, z, null, 18); // upper cone
    cyl(0.025, 0.055, 0.05, coffeeDark, x, floor + 0.03, z, null, 16); // coffee
    cyl(0.034, 0.034, 0.04, woodLid, x, floor + 0.113, z, null, 14); // wooden collar
  };

  /** Steel gooseneck kettle: body, lid, knob, long spout (left) and black handle (right). */
  const kettle = (x: number, floor: number, z: number) => {
    cyl(0.065, 0.09, 0.13, M.chrome, x, floor + 0.065, z, null, 20); // body
    cyl(0.05, 0.065, 0.03, M.chrome, x, floor + 0.145, z, null, 20); // lid
    ell(M.black, 0.018, 0.018, 0.018, x, floor + 0.17, z); // lid knob
    cylR(0.008, 0.015, 0.2, M.chrome, x - 0.13, floor + 0.12, z, 0, 0, 0.64); // spout
    handle(M.black, 0.055, 0.01, x + 0.085, floor + 0.09, z); // handle
  };

  /** Glass French press: frame, coffee, plunger rod and knob, side handle. */
  const press = (x: number, floor: number, z: number) => {
    cyl(0.06, 0.06, 0.02, M.black, x, floor + 0.01, z, null, 16); // base
    cyl(0.055, 0.055, 0.16, M.glass, x, floor + 0.1, z, null, 16); // glass beaker
    cyl(0.05, 0.05, 0.075, coffeeDark, x, floor + 0.0575, z, null, 14); // coffee
    cyl(0.06, 0.06, 0.02, M.black, x, floor + 0.19, z, null, 16); // lid ring
    cyl(0.005, 0.005, 0.08, M.chrome, x, floor + 0.24, z, null, 8); // plunger rod
    ell(M.black, 0.015, 0.015, 0.015, x, floor + 0.285, z); // plunger knob
    handle(M.black, 0.045, 0.007, x + 0.07, floor + 0.1, z); // handle
  };

  /** Amber syrup bottle with a black pump and a printed label. */
  const bottle = (x: number, floor: number, z: number, label: string) => {
    cyl(0.032, 0.036, 0.18, amber, x, floor + 0.09, z, null, 16); // body
    cyl(0.012, 0.016, 0.04, amber, x, floor + 0.2, z, null, 12); // neck
    cyl(0.01, 0.01, 0.03, M.black, x, floor + 0.235, z, null, 10); // pump stem
    box(0.055, 0.022, 0.022, M.black, x + 0.012, floor + 0.258, z); // pump head
    labelPlane(makeBottleLabelCanvas(label), 0.055, 0.082, x, floor + 0.085, z + 0.0355);
  };

  /** Round storage canister with a steel lid. */
  const canister = (x: number, floor: number, z: number, body: THREE.Material, r = 0.045, h = 0.13) => {
    cyl(r, r, h, body, x, floor + h / 2, z, null, 18);
    cyl(r * 1.05, r * 1.05, 0.015, M.chrome, x, floor + h + 0.0075, z, null, 18);
  };

  /** Stemmed tasting glass: foot, stem and bowl. */
  const tastingGlass = (x: number, floor: number, z: number) => {
    cyl(0.035, 0.035, 0.004, M.glass, x, floor + 0.002, z, null, 14); // foot
    cyl(0.004, 0.004, 0.1, M.glass, x, floor + 0.054, z, null, 6); // stem
    ell(M.glass, 0.045, 0.05, 0.045, x, floor + 0.14, z); // bowl
  };

  /**
   * Fan of leaves growing out of a point (used by the plants).
   * Each leaf is a thin ellipsoid pointing away from (cx, baseY, cz).
   */
  const leafFan = (
    cx: number,
    baseY: number,
    cz: number,
    count: number,
    len0: number,
    lenStep: number,
    halfW: number,
    lean0: number,
    leanStep: number,
  ) => {
    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < count; i++) {
      const a = i * 2.4; // golden angle so leaves spread evenly around
      const lean = lean0 + (i % 4) * leanStep; // how far each leaf tilts outwards
      const len = len0 + (i % 5) * lenStep; // leaf length
      // direction the leaf points
      const dir = new THREE.Vector3(Math.sin(lean) * Math.cos(a), Math.cos(lean), Math.sin(lean) * Math.sin(a));
      const m = new THREE.Mesh(unitSphere, i % 2 ? leaf : leafLight);
      m.scale.set(halfW, len / 2, 0.008); // thin flat leaf
      m.quaternion.setFromUnitVectors(up, dir); // rotate the long axis onto `dir`
      m.position.set(cx + dir.x * len * 0.5, baseY + dir.y * len * 0.5, cz + dir.z * len * 0.5);
      m.castShadow = true;
      barRoot.add(m);
    }
  };

  /**
   * White pot with a leafy plant.
   * @param s     overall scale
   * @param trail true = add vines that hang down over the front of the shelf
   */
  const pottedPlant = (x: number, floor: number, z: number, s = 1, trail = false) => {
    cyl(0.07 * s, 0.055 * s, 0.1 * s, pot, x, floor + 0.05 * s, z, null, 16); // pot
    cyl(0.064 * s, 0.064 * s, 0.006, bean, x, floor + 0.1 * s, z, null, 14); // soil
    // main bush of leaves
    leafFan(x, floor + 0.1 * s, z, 14, 0.14 * s, 0.025 * s, 0.045 * s, 0.15, 0.25);

    if (trail) {
      // vines: leaves that leave the pot, curve forward, then hang straight down
      const rimY = floor + 0.1 * s;
      for (let i = 0; i < 11; i++) {
        const forward = Math.min(i, 4) * 0.045; // move toward the front edge first
        ell(
          i % 2 ? leaf : leafLight,
          0.05,
          0.07,
          0.015,
          x + 0.05 + Math.sin(i * 1.3) * 0.03,
          rimY - i * 0.045,
          z + 0.06 + forward,
          0.4,
        );
      }
    }
  };

  // --------------------------------------------------------------------------
  // d. THE WOODEN STRUCTURE
  // --------------------------------------------------------------------------

  // back panel (vertical planks) just in front of the plaster wall
  box(W, PANEL_H, 0.02, woodUpright, CX, PANEL_CY, Z_BACK + 0.01);

  // the four horizontal boards (bottom, two shelves, top)
  for (const y of BOARD_Y) {
    box(W, BOARD_T, DEPTH, woodBoard, CX, y, Z_C);
  }

  // left and right end panels
  box(SIDE_T, PANEL_H, DEPTH, woodUpright, X_LEFT + SIDE_T / 2, PANEL_CY, Z_C);
  box(SIDE_T, PANEL_H, DEPTH, woodUpright, X_RIGHT - SIDE_T / 2, PANEL_CY, Z_C);

  // per row: vertical dividers, LED strip and glow wash for every cell
  ROW_CELLS.forEach((cells, r) => {
    const rowCy = (BOARD_Y[r] + BOARD_Y[r + 1]) / 2; // vertical centre of the row

    // dividers sit on the boundary between neighbouring cells
    cells.slice(1).forEach((c) => {
      box(DIV_T, ROW_H, DEPTH, woodUpright, c.x0, rowCy, Z_C);
    });

    cells.forEach((c) => {
      // warm LED strip along the front underside of the board above
      box(c.w - 0.05, 0.012, 0.02, led, c.cx, CEIL[r] - 0.008, Z_FRONT - 0.03);
      // soft glow on the back panel that fades down from the strip
      const glow = new THREE.Mesh(new THREE.PlaneGeometry(c.w - 0.03, 0.34), glowMat);
      glow.position.set(c.cx, CEIL[r] - 0.17, Z_BACK + 0.022);
      barRoot.add(glow);
    });
  });

  // --------------------------------------------------------------------------
  // e. FILLING THE CELLS
  // --------------------------------------------------------------------------

  // ===== TOP ROW (5 cells) ===================================================
  {
    const f = FLOOR[2];
    const c = ROW_CELLS[2];

    // cell 1: white pot with a trailing plant
    pottedPlant(c[0].cx, f, Z_ITEM, 1, true);

    // cell 2: four wood-lidded bean jars (alternating front / back like the photo)
    [-0.19, -0.065, 0.06, 0.185].forEach((dx, i) => {
      jar(c[1].cx + dx, f, i % 2 ? -6.72 : -6.66);
    });

    // cell 3: gooseneck kettle (left) and French press (right)
    kettle(c[2].cx - 0.07, f, Z_ITEM);
    press(c[2].cx + 0.17, f, Z_ITEM);

    // cell 4: three cups on saucers
    [-0.18, 0, 0.18].forEach((dx, i) => {
      cupSet(c[3].cx + dx, f, i % 2 ? -6.66 : -6.7);
    });

    // cell 5: glass cone, cup with dripper, small bush plant
    glassCone(c[4].cx - 0.2, f, Z_ITEM);
    cupWithDripper(c[4].cx - 0.04, f, Z_ITEM);
    pottedPlant(c[4].cx + 0.2, f, Z_ITEM, 0.8);
  }

  // ===== MIDDLE ROW (3 cells) ================================================
  {
    const f = FLOOR[1];
    const c = ROW_CELLS[1];

    // cell 1: eight coffee bags. Four labelled in front, four plain peeking out behind.
    const bags = [
      { dx: -0.36, kraft: false, title: 'ESPRESSO', sub: 'Premium Blend', h: 0.36 },
      { dx: -0.12, kraft: false, title: 'HOUSE BLEND', sub: 'Premium Coffee', h: 0.36 },
      { dx: 0.12, kraft: true, title: 'ETHIOPIA SIDAMO', sub: 'Single Origin', h: 0.34 },
      { dx: 0.36, kraft: true, title: 'KENYA AA', sub: 'Single Origin', h: 0.34 },
    ];
    bags.forEach((b) => {
      // plain bag behind: slightly left and back so its edge shows
      bag(c[0].cx + b.dx - 0.07, f, Z_ITEM - 0.05, b.kraft, null, '', b.h - 0.02);
      // labelled bag in front
      bag(c[0].cx + b.dx, f, Z_ITEM, b.kraft, b.title, b.sub, b.h);
    });

    // cell 2: two cups, pour-over set (black cone), two carafes
    cupSet(c[1].cx - 0.4, f, -6.66, 1.05);
    cupSet(c[1].cx - 0.2, f, -6.7, 1.05);
    pourOver(c[1].cx + 0.02, f, Z_ITEM, M.black);
    carafe(c[1].cx + 0.27, f, -6.66);
    carafe(c[1].cx + 0.42, f, -6.72);

    // cell 3: three syrup bottles, black canister, small bean jar
    bottle(c[2].cx - 0.36, f, Z_ITEM, 'VANILLA');
    bottle(c[2].cx - 0.22, f, Z_ITEM, 'CARAMEL');
    bottle(c[2].cx - 0.08, f, Z_ITEM, 'HAZELNUT');
    canister(c[2].cx + 0.1, f, Z_ITEM, canisterBlack);
    jar(c[2].cx + 0.27, f, Z_ITEM, 0.8);
  }

  // ===== BOTTOM ROW (5 cells) ================================================
  {
    const f = FLOOR[0];
    const c = ROW_CELLS[0];

    // cell 1: four tasting glasses (alternating front / back)
    [-0.2, -0.07, 0.06, 0.19].forEach((dx, i) => {
      tastingGlass(c[0].cx + dx, f, i % 2 ? -6.72 : -6.66);
    });

    // cell 2: two labelled kraft bags with a plain one behind each
    bag(c[1].cx - 0.19, f, Z_ITEM - 0.05, true, null, '', 0.32);
    bag(c[1].cx - 0.12, f, Z_ITEM, true, 'GUATEMALA ANTIGUA', 'Single Origin', 0.34);
    bag(c[1].cx + 0.05, f, Z_ITEM - 0.05, true, null, '', 0.32);
    bag(c[1].cx + 0.12, f, Z_ITEM, true, 'COLOMBIA SUPREMO', 'Single Origin', 0.34);

    // cell 3: two cup stacks, a stack of two mugs, one small glass cup
    cupStack(c[2].cx - 0.22, f, Z_ITEM, 2, 0.95);
    cupStack(c[2].cx - 0.07, f, Z_ITEM, 2, 0.95);
    mug(c[2].cx + 0.09, f, Z_ITEM);
    mug(c[2].cx + 0.09, f + 0.1, Z_ITEM);
    glassCup(c[2].cx + 0.25, f, Z_ITEM, 0.8);

    // cell 4: two glass pour-over sets and a French press
    pourOver(c[3].cx - 0.2, f, Z_ITEM, M.glass);
    pourOver(c[3].cx - 0.02, f, Z_ITEM, M.glass);
    press(c[3].cx + 0.175, f, Z_ITEM);

    // cell 5: bush plant, black and cream canisters, bean jar
    pottedPlant(c[4].cx - 0.2, f, Z_ITEM, 0.85);
    canister(c[4].cx - 0.03, f, Z_ITEM, canisterBlack, 0.04, 0.12);
    canister(c[4].cx + 0.07, f, Z_ITEM, canisterCream, 0.04, 0.1);
    jar(c[4].cx + 0.2, f, Z_ITEM, 0.8);
  }
}