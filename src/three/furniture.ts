import * as THREE from 'three';
import { seatPositions } from '@/lib/threeLib/seats';
import type { TableDef } from '@/lib/types';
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

export interface BuiltTable {
  def: TableDef;
  group: THREE.Group;
  marker: TableMarker;
}

export interface ChairOptions {
  variant?: string | null;
  color?: string | null;
  width: number;
  depth: number;
  height: number;
}

function itemColor(options: ChairOptions): THREE.ColorRepresentation {
  const value = options.color ?? options.variant;
  if (value && /^#[\da-f]{3,8}$/i.test(value)) return value;
  return '#8b8175';
}

export function buildChair(options: ChairOptions): THREE.Group {
  const group = new THREE.Group();
  const color = itemColor(options);
  const material = new THREE.MeshStandardMaterial({ color, roughness: 0.72 });
  const frame = new THREE.MeshStandardMaterial({ color: new THREE.Color(color).multiplyScalar(0.72), roughness: 0.82 });
  const seatHeight = options.height * 0.55;
  const seat = new THREE.Mesh(
    new THREE.BoxGeometry(options.width * 0.92, options.height * 0.09, options.depth * 0.92),
    material,
  );
  seat.position.y = seatHeight;
  group.add(seat);
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      const leg = new THREE.Mesh(
        new THREE.BoxGeometry(options.width * 0.06, seatHeight, options.depth * 0.06),
        frame,
      );
      leg.position.set(x * options.width * 0.4, seatHeight / 2, z * options.depth * 0.4);
      group.add(leg);
    }
  }
  const back = new THREE.Mesh(
    new THREE.BoxGeometry(options.width * 0.92, options.height * 0.4, options.depth * 0.08),
    material,
  );
  back.position.set(0, seatHeight + options.height * 0.22, -options.depth * 0.42);
  group.add(back);
  return group;
}

export function buildTable(t: TableDef, _M: Materials, scene: THREE.Scene): BuiltTable {
  const g = new THREE.Group();
  g.position.set(t.x, 0, t.z);
  g.rotation.y = ((t.rot ?? 0) * Math.PI) / 180;
  const width = t.shape === 'round' ? t.r * 2 : t.w;
  const depth = t.shape === 'round' ? t.r * 2 : t.d;
  const height = t.height ?? 0.75;
  const wood = new THREE.MeshStandardMaterial({ color: itemColor({ ...t, width, depth, height }), roughness: 0.75 });
  const top = t.shape === 'round'
    ? new THREE.CylinderGeometry(width / 2, width / 2, 0.1, 48)
    : new THREE.BoxGeometry(width, 0.1, depth);
  const tabletop = new THREE.Mesh(top, wood);
  tabletop.position.y = height - 0.05;
  g.add(tabletop);
  const legHeight = height - 0.1;
  const legMaterial = new THREE.MeshStandardMaterial({ color: new THREE.Color(wood.color).multiplyScalar(0.72), roughness: 0.82 });
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, legHeight, 0.06), legMaterial);
      leg.position.set(sx * (width / 2 - 0.08), legHeight / 2, sz * (depth / 2 - 0.08));
      g.add(leg);
    }
  }

  const seats = seatPositions({
    chair_count: t.cap,
    shape: t.shape,
    width,
    depth,
  });
  seats.forEach(([sx, sz, srot]) => {
    const chair = buildChair({
      width: 0.45,
      depth: 0.45,
      height: 0.75,
      variant: t.variant,
      color: t.color,
    });
    chair.position.set(sx, 0, sz);
    chair.rotation.y = srot;
    g.add(chair);
  });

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
