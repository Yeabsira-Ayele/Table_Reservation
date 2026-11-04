import * as THREE from 'three';

export interface ChairOptions {
  variant?: string | null;
  color?: string | null;
  width: number;
  depth: number;
  height: number;
}

function itemColor(options: ChairOptions): THREE.ColorRepresentation {
  const value = options.color ?? options.variant;
  if (value && /^#[\da-f]{3,8}$/i.test(value)) return value;
  return '#8b8175';
}

export function buildChair(options: ChairOptions): THREE.Group {
  const group = new THREE.Group();
  const color = itemColor(options);
  const material = new THREE.MeshStandardMaterial({ color, roughness: 0.72 });
  const frame = new THREE.MeshStandardMaterial({ color: new THREE.Color(color).multiplyScalar(0.72), roughness: 0.82 });
  const seatHeight = options.height * 0.55;
  const seat = new THREE.Mesh(
    new THREE.BoxGeometry(options.width * 0.92, options.height * 0.09, options.depth * 0.92),
    material,
  );
  seat.position.y = seatHeight;
  group.add(seat);
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      const leg = new THREE.Mesh(
        new THREE.BoxGeometry(options.width * 0.06, seatHeight, options.depth * 0.06),
        frame,
      );
      leg.position.set(x * options.width * 0.4, seatHeight / 2, z * options.depth * 0.4);
      group.add(leg);
    }
  }
  const back = new THREE.Mesh(
    new THREE.BoxGeometry(options.width * 0.92, options.height * 0.4, options.depth * 0.08),
    material,
  );
  back.position.set(0, seatHeight + options.height * 0.22, -options.depth * 0.42);
  group.add(back);
  return group;
}
