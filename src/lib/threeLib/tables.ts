import type { MarkerState } from '../types';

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