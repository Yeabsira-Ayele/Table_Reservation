import type { TableDef } from '../types';
import { CATEGORY_LABEL, type Table, type TableCategory } from '@/types/legacy-table';

const num = (v: unknown): number | null => {
  const n = typeof v === 'string' ? parseFloat(v) : (v as number);
  return typeof n === 'number' && Number.isFinite(n) ? n : null;
};

/** Generic fallback for legacy callers without catalog dimensions. */
export function defaultFootprint(_capacity: number, shape: 'rect' | 'round') {
  return shape === 'round'
    ? { shape: 'round' as const, r: 0.7 }
    : { shape: 'rect' as const, w: 1.2, d: 0.9 };
}

/** Turns a legacy table row from the API into what the existing 3D engine draws. */
export function toTableDef(t: Table): TableDef | null {
  const x = num(t.pos_x);
  const z = num(t.pos_z);
  if (x === null || z === null) return null;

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
  return {
    ...base,
    shape: 'rect',
    w: num(t.width) ?? 1.2,
    d: num(t.depth) ?? 0.9,
  };
}
