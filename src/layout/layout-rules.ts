// Floor-plan placement rules (pure functions, no database, no Nest).
//
// IMPORTANT: this is a port of `src/lib/floorplan.ts` in the frontend. The two
// copies must give the same answers. If you change a number here, change it
// there too (and the other way round).
//
// Coordinates are metres in the 3D scene: x runs left to right, z runs from
// the back wall (z = -7) to the entrance (z = +7). The patio is z > 7.

export type Point = { x: number; z: number };

export type RuleTable = {
  /** table_id for existing tables, or a client key / name for new ones. */
  key: string | number;
  name: string;
  shape: 'rect' | 'round';
  width: number | null;
  depth: number | null;
  radius: number | null;
  pos_x: number;
  pos_z: number;
  rotation: number;
};

export type LayoutProblem = {
  /** Set for tables that already exist. */
  table_id: number | null;
  /** The editor's own key for a new table (null for existing tables). */
  client_id: string | null;
  name: string;
  problem: string;
};

// ───────────────────────── Numbers ─────────────────────────

export const ROOM = { x0: -10, x1: 6, z0: -7, z1: 7 } as const;
export const ROOM_MARGIN = 0.1;

export const PATIO = { x0: -10.5, x1: 6.5, z0: 7.0, z1: 9.9 } as const;
export const PATIO_MARGIN = { side: 0.05, bottom: 0.05, glass: 0.2 } as const;

/** Chair reach beyond the table edge, used against walls and keep-out zones. */
export const CHAIR_REACH_FULL = 0.62;
/** Chair reach used between two tables (chairs may tuck under a neighbour). */
export const CHAIR_REACH_NEIGHBOUR = 0.5;
/** Rectangular tables are widened by this much on each side (x). */
export const RECT_SIDE_EXTRA = 0.1;

export const ROUND_SIDES = 24;
export const EPSILON = 1e-6;

export const MAX_TABLES = 60;
export const POS_X_RANGE = { min: -11, max: 7 } as const;
export const POS_Z_RANGE = { min: -10, max: 10.2 } as const;

export type KeepOut = { name: string; x0: number; z0: number; x1: number; z1: number };

export const KEEP_OUT: readonly KeepOut[] = [
  { name: 'the coffee bar', x0: -9.6, z0: -6.1, x1: -1.4, z1: -3.9 },
  { name: 'the kitchen opening', x0: -0.2, z0: -7, x1: 1.8, z1: -5.8 },
  { name: 'the toilet', x0: 2.9, z0: -7, x1: 6, z1: -5.0 },
  { name: 'the entrance', x0: -1.4, z0: 5.8, x1: 1.4, z1: 7 },
];

// ───────────────────────── Sizes for new tables ─────────────────────────

export type TableCategoryName = 'for_2' | 'for_4' | 'group';

export function categoryForSeats(seats: number): TableCategoryName {
  if (seats <= 2) return 'for_2';
  if (seats <= 4) return 'for_4';
  return 'group';
}

export function sizeFor(shape: 'rect' | 'round', seats: number) {
  if (shape === 'round') return { width: null, depth: null, radius: 0.7 };
  const width = seats <= 2 ? 0.9 : seats <= 4 ? 1.5 : 2.5;
  return { width, depth: 0.9, radius: null };
}

// ───────────────────────── Geometry ─────────────────────────

/** Corners of the table outline in the room, chairs included. */
export function tablePolygon(
  t: Pick<RuleTable, 'shape' | 'width' | 'depth' | 'radius' | 'pos_x' | 'pos_z' | 'rotation'>,
  chairReach: number,
): Point[] {
  let local: Point[];
  if (t.shape === 'round') {
    const r = (t.radius ?? 0) + chairReach;
    local = Array.from({ length: ROUND_SIDES }, (_, i) => {
      const a = (i / ROUND_SIDES) * Math.PI * 2;
      return { x: Math.cos(a) * r, z: Math.sin(a) * r };
    });
  } else {
    const hw = (t.width ?? 0) / 2 + RECT_SIDE_EXTRA;
    const hd = (t.depth ?? 0) / 2 + chairReach;
    local = [
      { x: -hw, z: -hd },
      { x: hw, z: -hd },
      { x: hw, z: hd },
      { x: -hw, z: hd },
    ];
  }
  // three.js rotation about the vertical axis.
  const rad = (t.rotation * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  return local.map((p) => ({
    x: p.x * cos + p.z * sin + t.pos_x,
    z: -p.x * sin + p.z * cos + t.pos_z,
  }));
}

function rectPolygon(r: { x0: number; z0: number; x1: number; z1: number }): Point[] {
  return [
    { x: r.x0, z: r.z0 },
    { x: r.x1, z: r.z0 },
    { x: r.x1, z: r.z1 },
    { x: r.x0, z: r.z1 },
  ];
}

function project(poly: Point[], ax: number, az: number) {
  let min = Infinity;
  let max = -Infinity;
  for (const p of poly) {
    const d = p.x * ax + p.z * az;
    if (d < min) min = d;
    if (d > max) max = d;
  }
  return { min, max };
}

/** Separating-axis test for two convex polygons. Touching is NOT overlapping. */
export function polygonsOverlap(a: Point[], b: Point[]): boolean {
  for (const poly of [a, b]) {
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i];
      const q = poly[(i + 1) % poly.length];
      // Normal of the edge (no need to normalise: we only compare ranges).
      const ax = q.z - p.z;
      const az = p.x - q.x;
      if (ax === 0 && az === 0) continue;
      const pa = project(a, ax, az);
      const pb = project(b, ax, az);
      // Scale the epsilon by the axis length so it stays "metres".
      const eps = EPSILON * Math.hypot(ax, az);
      if (pa.max <= pb.min + eps || pb.max <= pa.min + eps) return false;
    }
  }
  return true;
}

function insideBox(poly: Point[], x0: number, x1: number, z0: number, z1: number) {
  return poly.every(
    (p) =>
      p.x >= x0 - EPSILON && p.x <= x1 + EPSILON && p.z >= z0 - EPSILON && p.z <= z1 + EPSILON,
  );
}

export const isOutdoor = (t: Pick<RuleTable, 'pos_z'>) => t.pos_z > ROOM.z1;

/** Is the whole outline (chairs included) inside the dining room, with margin? */
export function insideRoom(poly: Point[]): boolean {
  return insideBox(
    poly,
    ROOM.x0 + ROOM_MARGIN,
    ROOM.x1 - ROOM_MARGIN,
    ROOM.z0 + ROOM_MARGIN,
    ROOM.z1 - ROOM_MARGIN,
  );
}

// ───────────────────────── Rules ─────────────────────────

function numbersProblem(t: RuleTable): string | null {
  const nums = [t.pos_x, t.pos_z, t.rotation];
  if (!nums.every((n) => typeof n === 'number' && Number.isFinite(n))) {
    return 'Position or rotation is not a valid number';
  }
  if (t.pos_x < POS_X_RANGE.min || t.pos_x > POS_X_RANGE.max) {
    return 'Table is far outside the restaurant (x)';
  }
  if (t.pos_z < POS_Z_RANGE.min || t.pos_z > POS_Z_RANGE.max) {
    return 'Table is far outside the restaurant (z)';
  }
  if (!Number.isInteger(t.rotation) || t.rotation < 0 || t.rotation > 359) {
    return 'Rotation must be a whole number from 0 to 359 degrees';
  }
  const ok = (n: unknown) => typeof n === 'number' && Number.isFinite(n) && n > 0;
  if (t.shape === 'rect' && !(ok(t.width) && ok(t.depth))) {
    return 'Rectangular tables need a width and depth';
  }
  if (t.shape === 'round' && !ok(t.radius)) {
    return 'Round tables need a radius';
  }
  return null;
}

/** The reason one table cannot stand where it is, ignoring other tables. */
export function placementProblem(t: RuleTable): string | null {
  const bad = numbersProblem(t);
  if (bad) return bad;

  const full = tablePolygon(t, CHAIR_REACH_FULL);

  if (isOutdoor(t)) {
    const inPatio = insideBox(
      full,
      PATIO.x0 + PATIO_MARGIN.side,
      PATIO.x1 - PATIO_MARGIN.side,
      PATIO.z0 + PATIO_MARGIN.glass,
      PATIO.z1 - PATIO_MARGIN.bottom,
    );
    if (!inPatio) {
      const nearGlass = full.some((p) => p.z < PATIO.z0 + PATIO_MARGIN.glass - EPSILON);
      return nearGlass
        ? 'Too close to the glass wall of the patio'
        : 'Goes outside the patio';
    }
    return null;
  }

  if (!insideRoom(full)) return 'Goes through a wall or outside the room';

  for (const k of KEEP_OUT) {
    if (polygonsOverlap(full, rectPolygon(k))) {
      return k.name === 'the entrance'
        ? 'Blocks the entrance'
        : `Overlaps ${k.name}`;
    }
  }
  return null;
}

const idOf = (t: RuleTable) => (typeof t.key === 'number' ? t.key : null);
const clientIdOf = (t: RuleTable) => (typeof t.key === 'string' ? t.key : null);

/**
 * A new table must use the standard size and category for its seats, so the
 * 3D room can draw it and the customer-facing label matches the table.
 */
export function newTableProblem(t: {
  shape: 'rect' | 'round';
  seating_capacity: number;
  category: string;
  width?: number | null;
  depth?: number | null;
  radius?: number | null;
}): string | null {
  if (t.category !== categoryForSeats(t.seating_capacity)) {
    return `A table for ${t.seating_capacity} must use category "${categoryForSeats(t.seating_capacity)}"`;
  }
  const want = sizeFor(t.shape, t.seating_capacity);
  const same = (a: number | null | undefined, b: number | null) =>
    a == null || b == null ? (a ?? null) === b : Math.abs(a - b) < 1e-9;
  if (
    !same(t.width, want.width) ||
    !same(t.depth, want.depth) ||
    !same(t.radius, want.radius)
  ) {
    return `A ${t.shape} table for ${t.seating_capacity} must use the standard size`;
  }
  return null;
}

/**
 * Every problem in a whole layout: each table on its own, then every pair
 * (indoor with indoor, outdoor with outdoor), then duplicate names.
 * An empty array means the layout is valid.
 */
export function validateLayout(tables: readonly RuleTable[]): LayoutProblem[] {
  const problems: LayoutProblem[] = [];
  const add = (t: RuleTable, problem: string) =>
    problems.push({ table_id: idOf(t), client_id: clientIdOf(t), name: t.name, problem });

  if (tables.length > MAX_TABLES) {
    problems.push({
      table_id: null,
      client_id: null,
      name: '(layout)',
      problem: `A layout can have at most ${MAX_TABLES} tables`,
    });
  }

  const usable: RuleTable[] = [];
  for (const t of tables) {
    const p = placementProblem(t);
    if (p) add(t, p);
    else usable.push(t);
  }

  const outlines = usable.map((t) => tablePolygon(t, CHAIR_REACH_NEIGHBOUR));
  for (let i = 0; i < usable.length; i++) {
    for (let j = i + 1; j < usable.length; j++) {
      if (isOutdoor(usable[i]) !== isOutdoor(usable[j])) continue;
      if (polygonsOverlap(outlines[i], outlines[j])) {
        add(usable[i], `Overlaps table "${usable[j].name}"`);
        add(usable[j], `Overlaps table "${usable[i].name}"`);
      }
    }
  }

  const seen = new Map<string, RuleTable>();
  for (const t of tables) {
    const key = t.name.trim().toLowerCase();
    const first = seen.get(key);
    if (first) add(t, `The name "${t.name}" is already used by another table`);
    else seen.set(key, t);
  }

  return problems;
}
