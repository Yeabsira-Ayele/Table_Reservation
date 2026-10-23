import { ROOM } from '@/lib/threeLib/room';
import type { TableDef } from '@/lib/types';

/**
 * Top-down floor plan of the restaurant, in metres, in the SAME coordinate system as the 3D
 * scene: x runs left -> right, z runs from the back wall (bar side, z = -7) to the entrance
 * (z = +7). Every number below was measured from the code in /three/environments:
 *   walls.ts   walls, glass sections, kitchen opening, entrance gap
 *   bar.ts     counter, stools (the bar group is shifted by -1.5 on x)
 *   bakeryCase.ts  glass case on the counter
 *   toilet.ts  restroom box and its door
 *   kitchen.ts kitchen behind the back wall
 * If the 3D room changes, update this file too: the 2D plan is drawn from it.
 */

export type Rect = { x0: number; z0: number; x1: number; z1: number };
export type Pt = [number, number];

const BAR_SHIFT = -1.5; // bar.ts moves the whole bar group left by this much

export const FLOORPLAN = {
  room: ROOM,

  // Front wall: glass either side of a 3 m entrance centred on x = 0.
  entrance: { x: 0, w: 3 },
  // Back wall: solid, with a 1.6 m opening into the kitchen centred on x = 0.8.
  kitchenOpening: { x: 0.8, w: 1.6 },
  // Solid wall thickness (walls.ts: 0.3, pushed outward so the inner face stays put).
  solidThickness: 0.3,
  solidInset: 0.05, // how far the thick wall reaches back into the room (0.05 m)

  kitchen: { x0: -0.6, z0: -9.65, x1: 2.2, z1: -7.05 } as Rect, // behind the back wall

  toilet: { x0: 3.75, z0: -6.95, x1: 5.95, z1: -5.2, doorZ: -6.075, doorW: 0.9 },

  bar: {
    counter: { x0: -9.5, z0: -6.0, x1: -1.5, z1: -5.1 } as Rect,
    bakeryCase: { x0: -4.09, z0: -6.04, x1: -2.11, z1: -5.36 } as Rect,
    stools: Array.from({ length: 5 }, (_, i) => ({ x: -7.2 + i * 1.6 + BAR_SHIFT, z: -4.5, r: 0.235 })),
  },

  // The outdoor seating strip in front of the glass wall (tables 16-21 live here).
  patio: { x0: ROOM.minX, z0: ROOM.maxZ, x1: ROOM.maxX, z1: ROOM.maxZ + 2.9 } as Rect,
} as const;

/**
 * Areas tables must stay out of (used when placing new tables, and by the editor in Part 2).
 * They include the room people need around each fixture, not just the fixture itself.
 */
export const KEEP_OUT: { name: string; rect: Rect }[] = [
  { name: 'Coffee bar and stools', rect: { x0: -9.6, z0: -6.1, x1: -1.4, z1: -3.9 } },
  { name: 'Kitchen opening', rect: { x0: -0.2, z0: -7, x1: 1.8, z1: -5.8 } },
  { name: 'Toilet', rect: { x0: 2.9, z0: -7, x1: 6, z1: -5.0 } },
  { name: 'Entrance', rect: { x0: -1.4, z0: 5.8, x1: 1.4, z1: 7 } },
];

// ---------- geometry helpers ----------

const CHAIR_REACH = 0.62; // table edge -> far edge of a chair (matches seats.ts: gap 0.42 + chair 0.2)

export const rectPoly = (r: Rect): Pt[] => [[r.x0, r.z0], [r.x1, r.z0], [r.x1, r.z1], [r.x0, r.z1]];

/** Outline of a table PLUS its chairs, rotated and placed in the room. Used for collision checks. */
export function tablePolygon(t: TableDef): Pt[] {
  const local: Pt[] =
    t.shape === 'round'
      ? Array.from({ length: 24 }, (_, i) => {
          const a = (i / 24) * Math.PI * 2;
          const r = t.r + CHAIR_REACH;
          return [Math.cos(a) * r, Math.sin(a) * r] as Pt;
        })
      : (() => {
          const hx = t.w / 2 + 0.1;
          const hz = t.d / 2 + CHAIR_REACH;
          return [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]] as Pt[];
        })();
  const th = ((t.rot ?? 0) * Math.PI) / 180; // same convention as three.js rotation.y
  const c = Math.cos(th);
  const s = Math.sin(th);
  return local.map(([lx, lz]) => [t.x + lx * c + lz * s, t.z - lx * s + lz * c] as Pt);
}

/** Do two convex polygons overlap? (separating axis test; touching edges do not count) */
export function polygonsOverlap(a: Pt[], b: Pt[]): boolean {
  for (const poly of [a, b]) {
    for (let i = 0; i < poly.length; i++) {
      const [x1, z1] = poly[i];
      const [x2, z2] = poly[(i + 1) % poly.length];
      const nx = z1 - z2;
      const nz = x2 - x1;
      let minA = Infinity, maxA = -Infinity, minB = Infinity, maxB = -Infinity;
      for (const [x, z] of a) { const d = x * nx + z * nz; minA = Math.min(minA, d); maxA = Math.max(maxA, d); }
      for (const [x, z] of b) { const d = x * nx + z * nz; minB = Math.min(minB, d); maxB = Math.max(maxB, d); }
      if (maxA <= minB + 1e-6 || maxB <= minA + 1e-6) return false; // a gap exists on this axis
    }
  }
  return true;
}

/** Is the whole outline inside the dining room (not through a wall)? */
export const insideRoom = (poly: Pt[], margin = 0.1) =>
  poly.every(([x, z]) => x >= ROOM.minX + margin && x <= ROOM.maxX - margin && z >= ROOM.minZ + margin && z <= ROOM.maxZ - margin);

/** Why a table can't sit here, or null if the spot is fine. */
export function placementProblem(t: TableDef, others: TableDef[]): string | null {
  const poly = tablePolygon(t);
  if (!insideRoom(poly)) return 'It would go through a wall.';
  for (const k of KEEP_OUT) if (polygonsOverlap(poly, rectPoly(k.rect))) return `It would block the ${k.name.toLowerCase()}.`;
  for (const o of others) if (o.id !== t.id && polygonsOverlap(poly, tablePolygon(o))) return 'It would overlap another table.';
  return null;
}

/** First free spot in the dining area for a new table (scans left to right, back to front). */
export function findFreeSpot(draft: TableDef, existing: TableDef[]): { x: number; z: number } | null {
  for (let z = -3; z <= 6; z += 0.5) {
    for (let x = -9; x <= 5; x += 0.5) {
      if (!placementProblem({ ...draft, x, z }, existing)) return { x, z };
    }
  }
  return null;
}
