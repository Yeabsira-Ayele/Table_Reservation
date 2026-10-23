import type { TableDef } from '../types';
import { CATEGORY_LABEL, type Table, type TableCategory } from '@/types/table';

const num = (v: unknown): number | null => {
  const n = typeof v === 'string' ? parseFloat(v) : (v as number);
  return typeof n === 'number' && Number.isFinite(n) ? n : null;
};

// Sensible footprint when a rect table has no width/depth saved yet.
const rectSize = (cap: number) => ({ w: cap <= 2 ? 0.9 : cap <= 4 ? 1.5 : 2.5, d: 0.9 });

/** Size a new table gets, by seats and shape. One place so the admin screen and 3D scene agree. */
export function defaultFootprint(cap: number, shape: 'rect' | 'round') {
  if (shape === 'round') return { shape: 'round' as const, r: 0.7 };
  const s = rectSize(cap);
  return { shape: 'rect' as const, w: s.w, d: s.d };
}

/** Turns a table row from the API into what the 3D engine draws. Returns null if it has no position. */
export function toTableDef(t: Table): TableDef | null {
  const x = num(t.pos_x);
  const z = num(t.pos_z);
  if (x === null || z === null) return null; // not placed on the floor plan yet

  const base = {
    id: t.table_id,
    type: CATEGORY_LABEL[t.category as TableCategory] ?? `Table for ${t.seating_capacity}`,
    cap: t.seating_capacity,
    x,
    z,
    loc: t.zone?.name ?? '',
    rot: num(t.rotation) ?? 0,
  };

  if (t.shape === 'round') {
    return { ...base, shape: 'round', r: num(t.radius) ?? 0.7 };
  }
  const size = rectSize(t.seating_capacity);
  return { ...base, shape: 'rect', w: num(t.width) ?? size.w, d: num(t.depth) ?? size.d };
}
