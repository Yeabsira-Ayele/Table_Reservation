import * as THREE from 'three';
import { seatPositions } from '@/lib/threeLib/seats';
import type { TableDef } from '@/lib/types';
import { makeBuilders } from './builders';
import { makeCanvas } from './canvas';
import type { Materials } from './materials';

export interface TableMarker {
  sprite: THREE.Sprite;
  draw: (color: number, label: string) => void;
}

const MARKER_W = 256;
const MARKER_H = 88;

export function createMarker(id: number): TableMarker {
  const { canvas, ctx: x } = makeCanvas(MARKER_W, MARKER_H);
  const texture = new THREE.CanvasTexture(canvas);
  // Canvas colours are sRGB; without this three.js treats them as linear and they look washed out.
  texture.colorSpace = THREE.SRGBColorSpace;
  // toneMapped: false keeps the scene's ACES tone mapping from dulling the label colours.
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: texture, depthTest: false, toneMapped: false }),
  );
  sprite.scale.set(1.6, 1.6 * (MARKER_H / MARKER_W), 1);
  sprite.renderOrder = 5;
  sprite.userData.tid = id;

  const draw = (color: number, label: string) => {
    x.clearRect(0, 0, MARKER_W, MARKER_H);
    const pad = 5;
    const w = MARKER_W - pad * 2;
    const h = MARKER_H - pad * 2;
    const r = h / 2;
    x.beginPath();
    x.moveTo(pad + r, pad);
    x.arcTo(pad + w, pad, pad + w, pad + h, r);
    x.arcTo(pad + w, pad + h, pad, pad + h, r);
    x.arcTo(pad, pad + h, pad, pad, r);
    x.arcTo(pad, pad, pad + w, pad, r);
    x.closePath();
    x.fillStyle = '#' + color.toString(16).padStart(6, '0');
    x.fill();
    x.lineWidth = 5;
    x.strokeStyle = '#fff';
    x.stroke();
    x.fillStyle = '#fff';
    x.font = 'bold 40px sans-serif';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText(label, MARKER_W / 2, MARKER_H / 2 + 3);
    texture.needsUpdate = true;
  };
  return { sprite, draw };
}

/** Open-ended curved band (part of a cylinder). Its middle sits at the back (-z) of the chair. */
function band(r: number, h: number, wrap: number, m: THREE.Material, y: number): THREE.Mesh {
  const geo = new THREE.CylinderGeometry(r, r, h, 32, 1, true, Math.PI - wrap / 2, wrap);
  const mesh = new THREE.Mesh(geo, m);
  mesh.position.y = y;
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

/**
 * "Horn" chair: wooden frame, curved top rail, black leather seat.
 * Local space: the chair faces +z, the backrest is at -z.
 */
function addChair(parent: THREE.Object3D, M: Materials, x: number, z: number, rotY: number) {
  const c = new THREE.Group();
  c.position.set(x, 0, z);
  c.rotation.y = rotY;
  const { box, cyl } = makeBuilders(c);

  const SEAT_Y = 0.43; // top of the wooden seat frame
  const R = 0.27; // radius of the curved back rail
  const postX = 0.19;
  const postZ = -Math.sqrt(R * R - postX * postX); // back posts sit exactly on the rail's arc

  // Seat frame (four rails)
  box(0.46, 0.06, 0.04, M.chairWood, 0, SEAT_Y - 0.03, 0.2, c); // front
  box(0.46, 0.06, 0.04, M.chairWood, 0, SEAT_Y - 0.03, postZ, c); // back
  box(0.04, 0.06, 0.4, M.chairWood, -0.21, SEAT_Y - 0.03, 0, c); // left
  box(0.04, 0.06, 0.4, M.chairWood, 0.21, SEAT_Y - 0.03, 0, c); // right

  // Black leather cushion
  box(0.44, 0.07, 0.43, M.leather, 0, SEAT_Y + 0.035, 0.0, c);

  // Front legs: tapered, slightly splayed
  for (const sx of [-1, 1]) {
    const leg = cyl(0.024, 0.014, 0.44, M.chairWood, sx * 0.2, 0.22, 0.19, c, 12);
    leg.rotation.z = sx * 0.05;
    leg.rotation.x = -0.05;
  }

  // Rear legs run straight up into the back posts
  for (const sx of [-1, 1]) cyl(0.02, 0.016, 0.88, M.chairWood, sx * postX, 0.44, postZ, c, 12);

  // Curved top rail ("horn") wrapping round the back, ends curl forward
  c.add(band(R, 0.09, Math.PI * 1.05, M.chairWood, 0.84));
  c.add(band(R + 0.02, 0.09, Math.PI * 1.05, M.chairWood, 0.84)); // second shell gives it thickness

  parent.add(c);
}

export interface BuiltTable {
  def: TableDef;
  group: THREE.Group;
  marker: TableMarker;
}

export function buildTable(t: TableDef, M: Materials, scene: THREE.Scene): BuiltTable {
  const g = new THREE.Group();
  g.position.set(t.x, 0, t.z);
  // [ROTATION] optional per-table rotation in degrees (see `rot` in lib/types.ts)
  g.rotation.y = ((t.rot ?? 0) * Math.PI) / 180;
  const { box, cyl } = makeBuilders(g);

  // Thick honey-wood top
  if (t.shape === 'round') cyl(t.r, t.r, 0.1, M.tableWood, 0, 0.76, 0, g, 48);
  else box(t.w, 0.1, t.d, M.tableWood, 0, 0.76, 0, g);

  // Black steel frame: two U-shaped sides joined by a stretcher
  const hx = t.shape === 'round' ? t.r * 0.62 : t.w / 2 - 0.14;
  const hz = t.shape === 'round' ? t.r * 0.62 : t.d / 2 - 0.12;
  const S = 0.05; // tube thickness
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) box(S, 0.71, S, M.steel, sx * hx, 0.355, sz * hz, g); // posts
    box(S, S, hz * 2 + S, M.steel, sx * hx, S / 2, 0, g); // floor rail
    box(S, S, hz * 2 + S, M.steel, sx * hx, 0.705 - S / 2, 0, g); // rail under the top
  }
  box(hx * 2, 0.04, 0.04, M.steel, 0, 0.02, 0, g); // floor stretcher

  // Chairs + place settings
  seatPositions(t).forEach(([sx, sz, srot]) => {
    addChair(g, M, sx, sz, srot);

    // Place setting: the chair position pulled in so it lands on the table top
    const clamp = (v: number, lim: number) => Math.max(-lim, Math.min(lim, v));
    const k = t.shape === 'round' ? t.r - 0.28 : 0;
    const px = t.shape === 'round' ? Math.sin(srot + Math.PI) * k : clamp(sx, t.w / 2 - 0.2);
    const pz = t.shape === 'round' ? Math.cos(srot + Math.PI) * k : clamp(sz, t.d / 2 - 0.2);
    cyl(0.13, 0.1, 0.02, M.ceramic, px, 0.82, pz, g, 16);
    box(0.015, 0.004, 0.15, M.chrome, px + 0.17, 0.822, pz, g);
    const glass = cyl(0.04, 0.035, 0.11, M.glass, px * 1.05 + 0.08, 0.86, pz * 1.05, g, 8);
    glass.castShadow = false;
  });

  // Centerpiece: white vase + flower
  cyl(0.04, 0.06, 0.14, M.ceramic, 0, 0.88, 0, g, 10);
  const flower = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.2, 6), M.leaf);
  flower.position.y = 1.05;
  g.add(flower);

  // Status label marker
  const marker = createMarker(t.id);
  marker.sprite.position.y = 2;
  g.add(marker.sprite);

  // Tag every mesh so raycasting can map hits back to a table
  g.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) o.userData.tid = t.id;
  });

  scene.add(g);
  return { def: t, group: g, marker };
}

// [SCENE] A single horn chair on its own, for the scene editor. Reuses addChair() above.
export function buildHornChair(M: Materials): THREE.Group {
  const g = new THREE.Group();
  addChair(g, M, 0, 0, 0);
  g.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) o.castShadow = o.receiveShadow = true;
  });
  return g;
}
