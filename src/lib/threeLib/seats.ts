export type Seat = [x: number, z: number, rotation: number];
export const CHAIR_WIDTH = 0.45;
export const CHAIR_HALF_WIDTH = CHAIR_WIDTH / 2;
export const CHAIR_WALL_REACH = 0.62;
export const CHAIR_NEIGHBOR_REACH = 0.5;
export const CHAIR_CENTER_REACH = CHAIR_WALL_REACH - CHAIR_HALF_WIDTH;
export interface SeatLayoutInput {
  chair_count: number | null;
  shape: 'rect' | 'round' | null;
  width: number;
  depth: number;
}

const ROUND_ANGLE_OFFSET = Math.PI / 2;

function centeredOffsets(count: number, span: number): number[] {
  if (count < 1) return [];
  if (count === 1) return [0];
  const spacing = Math.min(0.7, span / (count - 1));
  return Array.from({ length: count }, (_, index) =>
    (index - (count - 1) / 2) * spacing,
  );
}

/** Seat offsets in the item's local frame. This is the only chair-placement algorithm. */
export function seatPositions(item: SeatLayoutInput): Seat[] {
  const count = Math.max(0, Math.floor(item.chair_count ?? 0));
  if (!count) return [];

  if (item.shape === 'round') {
    const radius = Math.max(item.width, item.depth) / 2 + CHAIR_CENTER_REACH;
    return Array.from({ length: count }, (_, index) => {
      const angle = (index * Math.PI * 2) / count + ROUND_ANGLE_OFFSET;
      return [
        Math.sin(angle) * radius,
        Math.cos(angle) * radius,
        angle + Math.PI,
      ];
    });
  }

  const frontCount = Math.ceil(count / 2);
  const backCount = count - frontCount;
  const front = centeredOffsets(frontCount, item.width);
  const back = centeredOffsets(backCount, item.width);
  return [
    ...front.map((x): Seat => [x, item.depth / 2 + CHAIR_CENTER_REACH, Math.PI]),
    ...back.map((x): Seat => [x, -item.depth / 2 - CHAIR_CENTER_REACH, 0]),
  ];
}
