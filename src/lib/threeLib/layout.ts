import type { TableDef } from '../types';
import { CATEGORY_LABEL, type Table, type TableCategory } from '@/types/legacy-table';
import type { ItemTypeDef } from '@/types/table';

const num = (v: unknown): number | null => {
  const n = typeof v === 'string' ? parseFloat(v) : (v as number);
  return typeof n === 'number' && Number.isFinite(n) ? n : null;
};

interface FootprintGrowthRule {
  axis: 'width' | 'depth' | 'diameter';
  metersPerChair: number;
  chairsPerStep: number;
}

const FOOTPRINT_GROWTH_RULES: Readonly<Record<string, FootprintGrowthRule>> = {
  tableForTwo: { axis: 'width', metersPerChair: 0.3, chairsPerStep: 2 },
  tableForFour: { axis: 'width', metersPerChair: 0.3, chairsPerStep: 2 },
  groupTable: { axis: 'width', metersPerChair: 0.3, chairsPerStep: 2 },
  roundTable: { axis: 'diameter', metersPerChair: 0.2, chairsPerStep: 2 },
  bistroSet: { axis: 'diameter', metersPerChair: 0.2, chairsPerStep: 2 },
  oakBistro: { axis: 'diameter', metersPerChair: 0.2, chairsPerStep: 2 },
  diningSet: { axis: 'width', metersPerChair: 0.3, chairsPerStep: 2 },
  hornChairTable: { axis: 'width', metersPerChair: 0.3, chairsPerStep: 2 },
  sofa: { axis: 'width', metersPerChair: 0.35, chairsPerStep: 1 },
  boothSofa: { axis: 'width', metersPerChair: 0.35, chairsPerStep: 2 },
  bar: { axis: 'width', metersPerChair: 0.45, chairsPerStep: 1 },
  openKitchen: { axis: 'width', metersPerChair: 0.45, chairsPerStep: 1 },
};

export interface ItemFootprint {
  width: number;
  depth: number;
}

/** Derive a seating footprint from catalog dimensions and its per-model growth rule. */
export function itemFootprint(
  definition: ItemTypeDef,
  chairCount: number,
  size = definition.default_size,
): ItemFootprint {
  const rule = FOOTPRINT_GROWTH_RULES[definition.model_builder];
  if (!rule || !definition.default_chairs) return { width: size.width, depth: size.depth };
  const extraSteps = Math.max(
    0,
    Math.ceil((Math.max(0, chairCount) - definition.default_chairs) / rule.chairsPerStep),
  );
  const growth = extraSteps * rule.metersPerChair;
  if (rule.axis === 'width') return { width: size.width + growth, depth: size.depth };
  if (rule.axis === 'depth') return { width: size.width, depth: size.depth + growth };
  return { width: size.width + growth, depth: size.depth + growth };
}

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
