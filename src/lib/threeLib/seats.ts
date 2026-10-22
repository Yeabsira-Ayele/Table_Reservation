import type { Seat, TableDef } from '../types';

const CHAIR_GAP = 0.42; // distance from table edge to chair centre
const CHAIR_SPACING = 0.7; // distance between chairs on the same side

/** Evenly spaced offsets centred on 0, e.g. n=2 -> [-0.35, 0.35] */
const spread = (n: number) => Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * CHAIR_SPACING);

/**
 * Chair positions around a table: [x, z, rotationY] relative to the table centre.
 * Chairs face the table. Shared by the 3D scene and the 2D preview.
 */
export function seatPositions(t: TableDef): Seat[] {
  const out: Seat[] = [];

  if (t.shape === 'round') {
    const radius = t.r + CHAIR_GAP;
    const offset = t.cap === 3 || t.cap === 2 ? Math.PI / 2 : 0;
    for (let i = 0; i < t.cap; i++) {
      const a = (i * Math.PI * 2) / t.cap + offset;
      out.push([Math.sin(a) * radius, Math.cos(a) * radius, a + Math.PI]);
    }
    return out;
  }

  // Normal rectangular tables: chairs on the two long sides, facing each other.
  const front = Math.ceil(t.cap / 2);
  const back = t.cap - front;
  spread(front).forEach((x) => out.push([x, t.d / 2 + CHAIR_GAP, Math.PI]));
  spread(back).forEach((x) => out.push([x, -t.d / 2 - CHAIR_GAP, 0]));
  return out;
}