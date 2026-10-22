import type { MarkerState, TableDef } from '../types';

/**
 * All tables are rectangular unless shape is 'round'. IDs must be unique and run 1..N with no gaps.
 *  - 2-top: w 0.9 × d 0.9   (1 chair per long side)
 *  - 4-top: w 1.5 × d 0.9   (2 chairs per long side)
 *  - 6-top: w 2.5 × d 0.9   (3 chairs per long side)
 */
export const TABLES: TableDef[] = [
  // 1st column – left window
  { id: 1, type: 'Table for 2', shape: 'rect', w: 0.9, d: 0.9, cap: 2, x: -9, z: -2.5, loc: 'Left window' },
  { id: 2, type: 'Table for 2', shape: 'rect', w: 0.9, d: 0.9, cap: 2, x: -9, z: 0.2, loc: 'Left window' },
  { id: 3, type: 'Table for 2', shape: 'rect', w: 0.9, d: 0.9, cap: 2, x: -9, z: 2.8, loc: 'Left window' },
  { id: 4, type: 'Table for 4', shape: 'rect', w: 1.5, d: 0.9, cap: 4, x: -9, z: 5.5, loc: 'Left window' },

  // 2nd column
  { id: 5, type: 'Table for 4', shape: 'rect', w: 1.5, d: 0.9, cap: 4, x: -6.5, z: -2, loc: 'Bar side' },
  { id: 6, type: 'Table for 4', shape: 'rect', w: 1.5, d: 0.9, cap: 4, x: -6.5, z: 1, loc: 'Center left' },

  // 3rd column
  { id: 7, type: 'Table for 2', shape: 'rect', w: 0.9, d: 0.9, cap: 2, x: -4.3, z: -2, loc: 'Center left' },
  { id: 8, type: 'Table for 2', shape: 'rect', w: 0.9, d: 0.9, cap: 2, x: -4.3, z: 1.2, loc: 'Center left' },

  // 4th column – center dining area
  { id: 9, type: 'Table for 4', shape: 'rect', w: 1.5, d: 0.9, cap: 4, x: -2, z: -2, loc: 'Back wall' },
  { id: 10, type: 'Table for 4', shape: 'rect', w: 1.5, d: 0.9, cap: 4, x: -2, z: 1, loc: 'Center' },

  // 5th column
  { id: 11, type: 'Table for 2', shape: 'rect', w: 0.9, d: 0.9, cap: 2, x: 1.5, z: -2, loc: 'Center right' },
  { id: 12, type: 'Table for 2', shape: 'rect', w: 0.9, d: 0.9, cap: 2, x: 1.5, z: 1, loc: 'Center right' },

  // Last column – family / group dining (round)
  { id: 13, type: 'Family | Group', shape: 'round', r: 0.7, cap: 6, x: 4, z: -3.2, loc: 'Right side' },
  { id: 14, type: 'Family | Group', shape: 'round', r: 0.6, cap: 5, x: 4, z: 0, loc: 'Right side' },
  { id: 15, type: 'Family | Group', shape: 'round', r: 0.7, cap: 6, x: 4, z: 4, loc: 'Entrance right' },

  // Outside
  { id: 16, type: 'Family | Group', shape: 'rect', w: 1.5, d: 0.9, cap: 4, x: -9, z: 8.5, loc: 'Entrance right', rot: 90 },
  { id: 17, type: 'Family | Group', shape: 'rect', w: 1.5, d: 0.9, cap: 4, x: -7, z: 8.5, loc: 'Entrance right', rot: 90 },
  { id: 18, type: 'Family | Group', shape: 'rect', w: 1.5, d: 0.9, cap: 4, x: -5, z: 8.5, loc: 'Entrance right', rot: 90 },
  { id: 19, type: 'Family | Group', shape: 'rect', w: 1.5, d: 0.9, cap: 4, x: -3, z: 8.5, loc: 'Entrance right', rot: 90 },
  { id: 20, type: 'Family | Group', shape: 'rect', w: 1.5, d: 0.9, cap: 4, x: 5, z: 8.5, loc: 'Entrance right', rot: 90 },
  { id: 21, type: 'Family | Group', shape: 'rect', w: 1.5, d: 0.9, cap: 4, x: 3, z: 8.5, loc: 'Entrance right', rot: 90 },

  // Around mirror
  { id: 22, type: 'Table for 4', shape: 'rect', w: 1.5, d: 0.9, cap: 4, x: -5.5, z: 5.5, loc: 'Entrance left', rot: 90 },
  { id: 23, type: 'Table for 4', shape: 'rect', w: 1.5, d: 0.9, cap: 4, x: -2.5, z: 5.5, loc: 'Entrance left', rot: 90 },
];

export const STATUS_COLORS: Record<MarkerState, number> = {
  available: 0x2ecc71,
  selected: 0x3b82f6,
  reserved: 0xe5484d,
  occupied: 0x1b1d22,
  too_small: 0x8a8f98,
};

export const hex = (n: number) => '#' + n.toString(16).padStart(6, '0');

export const STATUS_LABEL: Record<MarkerState, string> = {
  available: 'Available',
  selected: 'Selected',
  reserved: 'Reserved',
  occupied: 'Occupied',
  too_small: 'Too small',
};

/** 12:00 – 21:00 in half-hour steps */
export const TIME_SLOTS: string[] = (() => {
  const out: string[] = [];
  for (let h = 12; h <= 21; h++) {
    for (const m of ['00', '30']) {
      if (h < 21 || m === '00') out.push(`${h}:${m}`);
    }
  }
  return out;
})();

export const GUEST_OPTIONS = [1, 2, 3, 4, 5, 6]; // largest tables seat 6