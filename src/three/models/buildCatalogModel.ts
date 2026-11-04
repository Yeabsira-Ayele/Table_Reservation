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
  shape?: 'rect' | 'round';
}

const STATE_COLORS: Record<UnitState, string> = {
  available: '#6f9d78',
  reserved: '#d2a84c',
  occupied: '#bc6d5b',
  too_small: '#8a8a8a',
  unavailable: '#6e6e6e',
};

function colorFor(item: Item, definition: ItemTypeDef, state?: UnitState): string {
  if (state && BOOKABLE_CATEGORIES.some((category) => category === item.category)) return STATE_COLORS[state];
  if (item.color) return item.color;
  const variant = definition.variants?.find((value) => value.key === item.variant);
  return variant?.swatch ?? '#8b8175';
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

export function buildTable(options: ModelBuildOptions): THREE.Group {
  const { item, definition, state } = options;
  const group = new THREE.Group();
  const color = colorFor(item, definition, state);
  const topHeight = Math.min(0.12, item.height * 0.14);
  const topY = Math.max(topHeight, item.height - topHeight / 2);

  if (item.shape === 'round') {
    mesh(new THREE.CylinderGeometry(item.width / 2, item.width / 2, topHeight, 48), color, topY, group);
  } else {
    mesh(new THREE.BoxGeometry(item.width, topHeight, item.depth), color, topY, group);
  }

  const legHeight = Math.max(0.1, item.height - topHeight);
  const legColor = new THREE.Color(color).multiplyScalar(0.72).getStyle();
  const legMaterial = new THREE.MeshStandardMaterial({ color: legColor, roughness: 0.82 });
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      const leg = new THREE.Mesh(
        new THREE.BoxGeometry(Math.min(0.08, item.width / 6), legHeight, Math.min(0.08, item.depth / 6)),
        legMaterial,
      );
      leg.position.set(x * (item.width / 2 - 0.08), legHeight / 2, z * (item.depth / 2 - 0.08));
      leg.castShadow = true;
      group.add(leg);
    }
  }

  if (item.category === 'SEATING' && item.chair_count) {
    for (const [x, z, rotation] of seatPositions(item)) {
      const chair = buildChair({
        width: Math.min(0.48, item.width * 0.45),
        depth: Math.min(0.48, item.depth * 0.45),
        height: 0.75,
        variant: item.variant,
        color: item.color ?? color,
      });
      chair.position.set(x, 0, z);
      chair.rotation.y = rotation;
      group.add(chair);
    }
  }
  return group;
}

function buildSofa(options: ModelBuildOptions): THREE.Group {
  const { item, definition, state } = options;
  const group = new THREE.Group();
  const color = colorFor(item, definition, state);
  mesh(new THREE.BoxGeometry(item.width, item.height * 0.32, item.depth), color, item.height * 0.24, group);
  mesh(
    new THREE.BoxGeometry(item.width * 0.94, item.height * 0.55, item.depth * 0.18),
    color,
    item.height * 0.55,
    group,
  ).position.z = -item.depth * 0.39;
  for (const side of [-1, 1]) {
    mesh(
      new THREE.BoxGeometry(item.width * 0.08, item.height * 0.42, item.depth * 0.9),
      color,
      item.height * 0.32,
      group,
    ).position.x = side * item.width * 0.46;
  }
  const cushionCount = Math.max(1, item.chair_count ?? 1);
  const cushionWidth = item.width * 0.84 / cushionCount;
  for (let index = 0; index < cushionCount; index += 1) {
    const cushion = mesh(
      new THREE.BoxGeometry(cushionWidth * 0.94, item.height * 0.08, item.depth * 0.56),
      color,
      item.height * 0.42,
      group,
    );
    cushion.position.x = -item.width * 0.42 + cushionWidth * (index + 0.5);
    cushion.position.z = item.depth * 0.12;
  }
  return group;
}

function buildSeat(options: ModelBuildOptions): THREE.Group {
  const { item, definition, state } = options;
  return buildChair({
    width: item.width,
    depth: item.depth,
    height: item.height,
    variant: item.variant,
    color: colorFor(item, definition, state),
  });
}

function buildDecor(options: ModelBuildOptions): THREE.Group {
  const { item, definition } = options;
  const group = new THREE.Group();
  const color = colorFor(item, definition);
  if (definition.model_builder === 'plants') {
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
  if (definition.model_builder === 'videoWall') {
    const frame = mesh(
      new THREE.BoxGeometry(item.width, item.height, Math.max(item.depth, 0.06)),
      color,
      item.height / 2,
      group,
    );
    frame.position.z = -item.depth / 2;
    const screenRows = Math.max(1, Math.floor(Number(item.props?.rows) || 2));
    const screenColumns = Math.max(1, Math.floor(Number(item.props?.columns) || 2));
    const screenColor = new THREE.MeshStandardMaterial({ color: '#30343a', metalness: 0.2, roughness: 0.3 });
    const gap = Math.min(item.width, item.height) * 0.025;
    const panelWidth = (item.width - gap * (screenColumns + 1)) / screenColumns;
    const panelHeight = (item.height - gap * (screenRows + 1)) / screenRows;
    for (let row = 0; row < screenRows; row += 1) {
      for (let column = 0; column < screenColumns; column += 1) {
        const screen = new THREE.Mesh(
          new THREE.BoxGeometry(panelWidth, panelHeight, Math.max(0.025, item.depth * 0.25)),
          screenColor,
        );
        screen.position.set(
          -item.width / 2 + gap + panelWidth * (column + 0.5),
          gap + panelHeight * (screenRows - row - 0.5),
          -item.depth / 2 - Math.max(0.025, item.depth * 0.25) / 2,
        );
        group.add(screen);
      }
    }
    return group;
  }
  const geometry = item.shape === 'round'
    ? new THREE.CylinderGeometry(item.width / 2, item.width / 2, item.height, 32)
    : new THREE.BoxGeometry(item.width, item.height, item.depth);
  mesh(geometry, color, item.height / 2, group);
  return group;
}

export const buildCatalogItem: ModelBuilder = (options) => {
  if (options.item.category === 'SEAT') return buildSeat(options);
  if (options.item.category === 'SEATING' || options.item.category === 'COMPOUND_SEATING') {
    return options.definition.model_builder === 'sofa' || options.definition.model_builder === 'boothSofa'
      ? buildSofa(options)
      : buildTable(options);
  }
  return buildDecor(options);
};

export function buildSeatingModel(
  modelBuilder: string,
  options: SeatingModelOptions,
): THREE.Group {
  const definition: ItemTypeDef = {
    type_key: modelBuilder,
    label: modelBuilder,
    category: 'SEATING',
    default_size: { width: options.width, depth: options.depth, height: options.height },
    min_size: { width: 0.1, depth: 0.1, height: 0.1 },
    max_size: { width: 20, depth: 10, height: 10 },
    default_chairs: options.chairCount,
    model_builder: modelBuilder,
  };
  const item: Item = {
    id: modelBuilder,
    type_key: modelBuilder,
    category: 'SEATING',
    name: modelBuilder,
    parent_id: null,
    pos_x: 0,
    pos_z: 0,
    elevation: 0,
    rotation: 0,
    width: options.width,
    depth: options.depth,
    height: options.height,
    variant: options.variant,
    color: options.color,
    props: null,
    chair_count: options.chairCount,
    shape: options.shape ?? 'rect',
    status: 'available',
    zone_id: null,
  };
  return buildCatalogItem({ item, definition });
}
