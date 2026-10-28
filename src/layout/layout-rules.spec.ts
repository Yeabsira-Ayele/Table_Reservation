import {
  categoryForSeats, polygonsOverlap, placementProblem, sizeFor, tablePolygon, validateLayout,
  type RuleTable,
} from './layout-rules.js';
import { ORIGINAL_TABLES } from './original-tables.js';

const rect = (over: Partial<RuleTable> = {}): RuleTable => ({
  key: 'new', name: 'N', shape: 'rect', width: 1.5, depth: 0.9, radius: null,
  pos_x: -6.5, pos_z: 1, rotation: 0, ...over,
});
const round = (over: Partial<RuleTable> = {}): RuleTable =>
  rect({ shape: 'round', width: null, depth: null, radius: 0.7, ...over });

describe('placement rules: the 23 original tables', () => {
  it('has all 23', () => {
    expect(ORIGINAL_TABLES).toHaveLength(23);
  });

  it('are all valid together (patio tables 16-21 included)', () => {
    expect(validateLayout(ORIGINAL_TABLES)).toEqual([]);
  });

  it.each(ORIGINAL_TABLES.map((t) => [t.name, t] as const))(
    '%s is valid on its own',
    (_name, t) => {
      expect(placementProblem(t)).toBeNull();
    },
  );
});

describe('placement rules: things that must be rejected', () => {
  it('through a wall', () => {
    expect(placementProblem(rect({ pos_x: -9.95, pos_z: 0 }))).toMatch(/wall|outside the room/i);
    expect(placementProblem(rect({ pos_x: 0, pos_z: -6.8 }))).toMatch(/wall|outside the room/i);
  });
  it('on the coffee bar', () => {
    expect(placementProblem(rect({ pos_x: -5, pos_z: -5 }))).toMatch(/coffee bar/);
  });
  it('on the toilet', () => {
    expect(placementProblem(rect({ pos_x: 4.5, pos_z: -4.5 }))).toMatch(/toilet/);
  });
  it('on the kitchen opening', () => {
    expect(placementProblem(rect({ pos_x: 0.8, pos_z: -5 }))).toMatch(/kitchen/);
  });
  it('too close to the entrance', () => {
    expect(placementProblem(rect({ pos_x: 0, pos_z: 5 }))).toMatch(/entrance/);
  });
  it('outside the patio (sideways)', () => {
    expect(placementProblem(rect({ pos_x: -10.9, pos_z: 8.5, rotation: 90 }))).toMatch(/outside the patio/i);
    expect(placementProblem(rect({ pos_x: 6.4, pos_z: 8.5, rotation: 90 }))).toMatch(/outside the patio/i);
  });
  it('outside the patio (past the bottom edge)', () => {
    expect(placementProblem(rect({ pos_x: 0, pos_z: 9.6, rotation: 90 }))).toMatch(/outside the patio/i);
  });
  it('too close to the glass wall', () => {
    expect(placementProblem(rect({ pos_x: 0, pos_z: 7.4 }))).toMatch(/glass wall/);
  });
  it('rotation that is not a whole number 0..359', () => {
    expect(placementProblem(rect({ rotation: 45.5 }))).toMatch(/Rotation/);
    expect(placementProblem(rect({ rotation: 360 }))).toMatch(/Rotation/);
    expect(placementProblem(rect({ rotation: -15 }))).toMatch(/Rotation/);
  });
  it('numbers that are not finite or far away', () => {
    expect(placementProblem(rect({ pos_x: Number.NaN }))).toMatch(/not a valid number/);
    expect(placementProblem(rect({ pos_x: Infinity }))).toMatch(/not a valid number/);
    expect(placementProblem(rect({ pos_x: 40 }))).toMatch(/far outside/);
    expect(placementProblem(rect({ pos_z: -20 }))).toMatch(/far outside/);
  });
  it('a table with no size', () => {
    expect(placementProblem(rect({ width: null }))).toMatch(/width and depth/);
    expect(placementProblem(round({ radius: null }))).toMatch(/radius/);
  });
  it('a round table in a wall', () => {
    expect(placementProblem(round({ pos_x: 5.5, pos_z: 0 }))).toMatch(/wall/);
  });
});

describe('placement rules: tables against each other', () => {
  it('flags both tables when they overlap', () => {
    const a = rect({ key: 1, name: 'A', pos_x: -6.5, pos_z: 1 });
    const b = rect({ key: 2, name: 'B', pos_x: -6.5, pos_z: 1.5 });
    const problems = validateLayout([a, b]);
    expect(problems.map((p) => p.table_id).sort()).toEqual([1, 2]);
    expect(problems[0].problem).toMatch(/Overlaps table/);
  });

  it('treats touching tables as NOT overlapping', () => {
    // Two 0.9 x 0.9 tables: neighbour outline is 1.1 wide, so 1.1 apart just touches.
    const a = rect({ key: 1, name: 'A', width: 0.9, pos_x: -6.0, pos_z: 1 });
    const b = rect({ key: 2, name: 'B', width: 0.9, pos_x: -4.9, pos_z: 1 });
    expect(validateLayout([a, b])).toEqual([]);
    const c = rect({ key: 3, name: 'C', width: 0.9, pos_x: -4.95, pos_z: 1 });
    expect(validateLayout([a, c]).length).toBe(2);
  });

  it('lets chairs tuck under a neighbour (0.5 reach between tables, 0.62 to walls)', () => {
    // depth 0.9: neighbour half-depth 0.95, so 1.9 apart is fine, 1.8 is not.
    const a = rect({ key: 1, name: 'A', pos_z: 0 });
    expect(validateLayout([a, rect({ key: 2, name: 'B', pos_z: 1.9 })])).toEqual([]);
    expect(validateLayout([a, rect({ key: 2, name: 'B', pos_z: 1.8 })])).toHaveLength(2);
  });

  it('accepts an indoor table next to a patio table', () => {
    const indoor = rect({ key: 1, name: 'A', pos_x: -6.5, pos_z: 5.5, rotation: 90 });
    const outdoor = rect({ key: 2, name: 'B', pos_x: -6.5, pos_z: 8.5, rotation: 90 });
    expect(validateLayout([indoor, outdoor])).toEqual([]);
  });

  it('rejects duplicate names (case and spaces ignored)', () => {
    const a = rect({ key: 1, name: 'Window 1', pos_x: -9, pos_z: 0 });
    const b = rect({ key: 2, name: ' window 1 ', pos_x: -6.5, pos_z: 1 });
    const problems = validateLayout([a, b]);
    expect(problems).toHaveLength(1);
    expect(problems[0].problem).toMatch(/already used/);
  });

  it('rejects more than 60 tables', () => {
    const many = Array.from({ length: 61 }, (_, i) => rect({ key: i, name: `X${i}`, pos_x: -50 }));
    expect(validateLayout(many).some((p) => /at most 60/.test(p.problem))).toBe(true);
  });
});

describe('geometry helpers', () => {
  it('rotates with the three.js convention', () => {
    // A table 2 m wide, rotated 90 degrees, points its width along z (toward -z for +x).
    const poly = tablePolygon(
      { shape: 'rect', width: 2, depth: 0.2, radius: null, pos_x: 0, pos_z: 0, rotation: 90 },
      0,
    );
    const xs = poly.map((p) => p.x);
    const zs = poly.map((p) => p.z);
    expect(Math.max(...zs) - Math.min(...zs)).toBeCloseTo(2.2, 6);
    expect(Math.max(...xs) - Math.min(...xs)).toBeCloseTo(0.2, 6);
  });

  it('round tables use a 24-sided outline of radius r + reach', () => {
    const poly = tablePolygon(
      { shape: 'round', width: null, depth: null, radius: 0.7, pos_x: 1, pos_z: 2, rotation: 0 },
      0.62,
    );
    expect(poly).toHaveLength(24);
    for (const p of poly) expect(Math.hypot(p.x - 1, p.z - 2)).toBeCloseTo(1.32, 6);
  });

  it('polygonsOverlap: overlapping, touching, apart', () => {
    const sq = (x: number) => [
      { x, z: 0 }, { x: x + 1, z: 0 }, { x: x + 1, z: 1 }, { x, z: 1 },
    ];
    expect(polygonsOverlap(sq(0), sq(0.5))).toBe(true);
    expect(polygonsOverlap(sq(0), sq(1))).toBe(false);
    expect(polygonsOverlap(sq(0), sq(2))).toBe(false);
  });

  it('sizes and categories for new tables', () => {
    expect(sizeFor('rect', 2)).toEqual({ width: 0.9, depth: 0.9, radius: null });
    expect(sizeFor('rect', 4)).toEqual({ width: 1.5, depth: 0.9, radius: null });
    expect(sizeFor('rect', 6)).toEqual({ width: 2.5, depth: 0.9, radius: null });
    expect(sizeFor('round', 6)).toEqual({ width: null, depth: null, radius: 0.7 });
    expect(categoryForSeats(1)).toBe('for_2');
    expect(categoryForSeats(2)).toBe('for_2');
    expect(categoryForSeats(3)).toBe('for_4');
    expect(categoryForSeats(4)).toBe('for_4');
    expect(categoryForSeats(5)).toBe('group');
  });
});
