import * as THREE from 'three';

const FLOOR_FINISH_COLORS = {
  wood: '#b89568',
  oak: '#c79e6c',
  polished: '#aaa9a5',
} as const;

export const FLOOR_FINISHES = Object.keys(FLOOR_FINISH_COLORS);

export function floorFinishColor(finish: string): THREE.Color {
  const color = FLOOR_FINISH_COLORS[finish as keyof typeof FLOOR_FINISH_COLORS];
  return new THREE.Color(color ?? FLOOR_FINISH_COLORS.wood);
}
