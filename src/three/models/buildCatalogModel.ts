import * as THREE from 'three';
import { BOOKABLE_CATEGORIES, type Item, type ItemTypeDef } from '@/types/table';
import { seatPositions } from '@/lib/threeLib/seats';
import { buildChair } from '../furniture';

export type UnitState = 'available' | 'reserved' | 'occupied' | 'too_small' | 'unavailable';

export interface ModelBuildOptions {
  item: Item;
  definition: ItemTypeDef;
  interactive?: boolean;
  state?: UnitState;
}

export type ModelBuilder = (options: ModelBuildOptions) => THREE.Group;

export interface SeatingModelOptions {
  chairCount: number;
  variant: string | null;
  color: string | null;
  width: number;
  depth: number;
  height: number;
  shape?: string | null;
}

const STATE_COLORS: Record<UnitState, string> = {
  available: '#6f9d78',
  reserved: '#d2a84c',
  occupied: '#bc6d5b',
  too_small: '#8a8a8a',
  unavailable: '#6e6e6e',
};

function colorFor(item: Item, definition: ItemTypeDef, state?: UnitState): string {
  if (state && BOOKABLE_CATEGORIES.some((category) => category === item.category)) {
    return STATE_COLORS[state];
  }
  const variant = definition.variants?.find((value) => value.key === item.variant);
  return item.color ?? variant?.swatch ?? '#8b8175';
}

function mesh(
  geometry: THREE.BufferGeometry,
  color: string,
  y: number,
  parent: THREE.Group,
): THREE.Mesh {
  const value = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({ color, roughness: 0.74, metalness: 0.04 }),
  );
  value.position.y = y;
  value.castShadow = true;
  value.receiveShadow = true;
  parent.add(value);
  return value;
}

/** Builds a table and places its chairs using the shared seat-position algorithm. */
export function buildTable(options: SeatingModelOptions): THREE.Group {
  const group = new THREE.Group();
  const color = options.color ?? '#8b8175';
  const topThickness = Math.min(0.12, options.height * 0.14);
  const topY = Math.max(topThickness, options.height - topThickness / 2);

  if (options.shape === 'round') {
    mesh(
      new THREE.CylinderGeometry(options.width / 2, options.width / 2, topThickness, 48),
      color,
      topY,
      group,
    );
  } else {
    mesh(
      new THREE.BoxGeometry(options.width, topThickness, options.depth),
      color,
      topY,
      group,
    );
  }

  const legHeight = Math.max(0.1, options.height - topThickness);
  const legMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color(color).multiplyScalar(0.72),
    roughness: 0.82,
  });
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      const leg = new THREE.Mesh(
        new THREE.BoxGeometry(
          Math.min(0.08, options.width / 6),
          legHeight,
          Math.min(0.08, options.depth / 6),
        ),
        legMaterial,
      );
      leg.position.set(
        x * (options.width / 2 - 0.08),
        legHeight / 2,
        z * (options.depth / 2 - 0.08),
      );
      leg.castShadow = true;
      group.add(leg);
    }
  }

  for (const [x, z, rotation] of seatPositions({
    chairCount: options.chairCount,
    shape: options.shape ?? 'rect',
    width: options.width,
    depth: options.depth,
  })) {
    const chair = buildChair({
      width: Math.min(0.48, options.width * 0.45),
      depth: Math.min(0.48, options.depth * 0.45),
      height: options.height,
      variant: options.variant,
      color: options.color,
    });
    chair.position.set(x, 0, z);
    chair.rotation.y = rotation;
    group.add(chair);
  }
  return group;
}

function seatingOptions(options: ModelBuildOptions): SeatingModelOptions {
  const { item, definition } = options;
  return {
    chairCount: item.chairCount ?? 0,
    variant: item.variant,
    color: colorFor(item, definition, options.state),
    width: item.width,
    depth: item.depth,
    height: item.height,
    shape: item.shape ?? definition.shape ?? 'rect',
  };
}

function buildSofa(options: SeatingModelOptions): THREE.Group {
  const group = new THREE.Group();
  const color = options.color ?? '#8b8175';
  mesh(
    new THREE.BoxGeometry(options.width, options.height * 0.32, options.depth),
    color,
    options.height * 0.24,
    group,
  );
  mesh(
    new THREE.BoxGeometry(options.width * 0.94, options.height * 0.55, options.depth * 0.18),
    color,
    options.height * 0.55,
    group,
  ).position.z = -options.depth * 0.39;
  for (const side of [-1, 1]) {
    mesh(
      new THREE.BoxGeometry(options.width * 0.08, options.height * 0.42, options.depth * 0.9),
      color,
      options.height * 0.32,
      group,
    ).position.x = side * options.width * 0.46;
  }
  const cushionCount = Math.max(1, options.chairCount);
  const cushionWidth = options.width * 0.84 / cushionCount;
  for (let index = 0; index < cushionCount; index += 1) {
    const cushion = mesh(
      new THREE.BoxGeometry(cushionWidth * 0.94, options.height * 0.08, options.depth * 0.56),
      color,
      options.height * 0.42,
      group,
    );
    cushion.position.x = -options.width * 0.42 + cushionWidth * (index + 0.5);
    cushion.position.z = options.depth * 0.12;
  }
  return group;
}

function buildSeat(options: ModelBuildOptions): THREE.Group {
  const { item, definition } = options;
  return buildChair({
    width: item.width,
    depth: item.depth,
    height: item.height,
    variant: item.variant,
    color: colorFor(item, definition, options.state),
  });
}

function buildDecor(options: ModelBuildOptions): THREE.Group {
  const { item, definition } = options;
  const group = new THREE.Group();
  const color = colorFor(item, definition);
  const builder = definition.modelBuilder;

  if (builder === 'plants') {
    mesh(
      new THREE.CylinderGeometry(Math.min(item.width, item.depth) * 0.06, Math.min(item.width, item.depth) * 0.1, item.height * 0.58, 12),
      '#72553b',
      item.height * 0.29,
      group,
    );
    for (let index = 0; index < 7; index += 1) {
      const angle = (index * Math.PI * 2) / 7;
      const leaf = mesh(
        new THREE.SphereGeometry(Math.min(item.width, item.depth) * 0.22, 12, 8),
        color,
        item.height * (0.62 + (index % 2) * 0.08),
        group,
      );
      leaf.position.x = Math.cos(angle) * item.width * 0.24;
      leaf.position.z = Math.sin(angle) * item.depth * 0.24;
      leaf.scale.set(0.75, 1.5, 0.75);
    }
    return group;
  }

  if (builder === 'videoWall') {
    mesh(
      new THREE.BoxGeometry(item.width, item.height, Math.max(item.depth, 0.06)),
      color,
      item.height / 2,
      group,
    ).position.z = -item.depth / 2;
    const screen = mesh(
      new THREE.BoxGeometry(item.width * 0.92, item.height * 0.84, 0.025),
      '#30343a',
      item.height * 0.52,
      group,
    );
    screen.position.z = -item.depth / 2 - 0.02;
    return group;
  }

  if (builder === 'entrance' || builder === 'kitchenDoor') {
    const frameWidth = Math.max(0.06, item.width * 0.08);
    mesh(new THREE.BoxGeometry(frameWidth, item.height, item.depth), color, item.height / 2, group)
      .position.x = -item.width / 2 + frameWidth / 2;
    mesh(new THREE.BoxGeometry(frameWidth, item.height, item.depth), color, item.height / 2, group)
      .position.x = item.width / 2 - frameWidth / 2;
    mesh(new THREE.BoxGeometry(item.width, frameWidth, item.depth), color, item.height - frameWidth / 2, group);
    return group;
  }

  if (builder === 'toilet') {
    mesh(new THREE.BoxGeometry(item.width * 0.55, item.height * 0.32, item.depth * 0.62), color, item.height * 0.16, group);
    mesh(new THREE.CylinderGeometry(item.width * 0.18, item.width * 0.2, item.height * 0.18, 20), color, item.height * 0.38, group)
      .position.z = item.depth * 0.12;
    mesh(new THREE.BoxGeometry(item.width * 0.45, item.height * 0.48, item.depth * 0.12), color, item.height * 0.7, group)
      .position.z = -item.depth * 0.36;
    return group;
  }

  if (builder === 'kitchen') {
    mesh(new THREE.BoxGeometry(item.width, item.height * 0.35, item.depth), color, item.height * 0.18, group);
    mesh(new THREE.BoxGeometry(item.width, item.height * 0.08, item.depth * 0.92), color, item.height * 0.39, group);
    return group;
  }

  if (builder === 'pumpkinChair' || builder === 'hornChair') {
    return buildSeat(options);
  }

  const geometry = item.shape === 'round'
    ? new THREE.CylinderGeometry(item.width / 2, item.width / 2, item.height, 32)
    : new THREE.BoxGeometry(item.width, item.height, item.depth);
  mesh(geometry, color, item.height / 2, group);
  return group;
}

export const buildCatalogItem: ModelBuilder = (options) => {
  if (options.item.category === 'SEAT') return buildSeat(options);
  if (options.item.category === 'COMPOUND_SEATING') {
    return buildTable({ ...seatingOptions(options), chairCount: 0 });
  }
  if (options.item.category === 'SEATING') {
    if (options.definition.modelBuilder === 'sofa' || options.definition.modelBuilder === 'boothSofa') {
      return buildSofa(seatingOptions(options));
    }
    return buildTable(seatingOptions(options));
  }
  return buildDecor(options);
};

export function buildSeatingModel(
  modelBuilder: string,
  options: SeatingModelOptions,
): THREE.Group {
  const definition: ItemTypeDef = {
    typeKey: modelBuilder,
    label: modelBuilder,
    category: 'SEATING',
    defaultSize: { width: options.width, depth: options.depth, height: options.height },
    minSize: { width: 0.1, depth: 0.1, height: 0.1 },
    maxSize: { width: 20, depth: 10, height: 10 },
    defaultChairs: options.chairCount,
    modelBuilder,
  };
  const item: Item = {
    id: modelBuilder,
    typeKey: modelBuilder,
    category: 'SEATING',
    name: modelBuilder,
    parentId: null,
    posX: 0,
    posZ: 0,
    elevation: 0,
    rotation: 0,
    width: options.width,
    depth: options.depth,
    height: options.height,
    variant: options.variant,
    color: options.color,
    props: null,
    chairCount: options.chairCount,
    shape: options.shape ?? 'rect',
    status: 'AVAILABLE',
    zoneId: null,
    retiredAt: null,
    createdAt: '',
    updatedAt: '',
  };
  return buildCatalogItem({ item, definition });
}
