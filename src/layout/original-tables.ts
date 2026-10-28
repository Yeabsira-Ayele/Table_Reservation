// The 23 original tables from prisma/seed.mjs. Used by tests: every one of them
// must pass the placement rules, or the rules were ported wrong.
import type { RuleTable } from './layout-rules.js';

const rect = (
  id: number, w: number, d: number, x: number, z: number, rotation = 0,
): RuleTable => ({
  key: id, name: `T${id}`, shape: 'rect', width: w, depth: d, radius: null,
  pos_x: x, pos_z: z, rotation,
});
const round = (id: number, r: number, x: number, z: number): RuleTable => ({
  key: id, name: `T${id}`, shape: 'round', width: null, depth: null, radius: r,
  pos_x: x, pos_z: z, rotation: 0,
});

export const ORIGINAL_TABLES: RuleTable[] = [
  rect(1, 0.9, 0.9, -9, -2.5), rect(2, 0.9, 0.9, -9, 0.2),
  rect(3, 0.9, 0.9, -9, 2.8), rect(4, 1.5, 0.9, -9, 5.5),
  rect(5, 1.5, 0.9, -6.5, -2), rect(6, 1.5, 0.9, -6.5, 1),
  rect(7, 0.9, 0.9, -4.3, -2), rect(8, 0.9, 0.9, -4.3, 1.2),
  rect(9, 1.5, 0.9, -2, -2), rect(10, 1.5, 0.9, -2, 1),
  rect(11, 0.9, 0.9, 1.5, -2), rect(12, 0.9, 0.9, 1.5, 1),
  round(13, 0.7, 4, -3.2), round(14, 0.6, 4, 0), round(15, 0.7, 4, 4),
  rect(16, 1.5, 0.9, -9, 8.5, 90), rect(17, 1.5, 0.9, -7, 8.5, 90),
  rect(18, 1.5, 0.9, -5, 8.5, 90), rect(19, 1.5, 0.9, -3, 8.5, 90),
  rect(20, 1.5, 0.9, 5, 8.5, 90), rect(21, 1.5, 0.9, 3, 8.5, 90),
  rect(22, 1.5, 0.9, -5.5, 5.5, 90), rect(23, 1.5, 0.9, -2.5, 5.5, 90),
];
