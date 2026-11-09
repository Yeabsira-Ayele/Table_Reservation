import * as THREE from 'three';
import { BOOKABLE_CATEGORIES, type Catalog, type Item, type LayoutDocument, type Room } from '@/types/table';
import type { UnitState } from './models/buildCatalogModel';
import { buildCatalogModel } from './models';
import { buildRoom } from './UnifiedRoom';
import { snapWallMountedItem } from '@/lib/threeLib/room';

const AVAILABILITY_LABEL_HEIGHT = 1.15;
const AVAILABILITY_LABEL_PIXEL_HEIGHT = 13;

export interface UnifiedLayoutOptions {
  interactiveIds?: ReadonlySet<string>;
  selectedIds?: ReadonlySet<string>;
  stateFor?: (item: Item) => UnitState;
  renderer?: THREE.WebGLRenderer;
}

function buildAvailabilityLabel(state: UnitState, itemId: string): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 192;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Could not create an availability label.');

  context.imageSmoothingEnabled = false;
  const isAvailable = state === 'available';
  const text = isAvailable
    ? 'AVAILABLE'
    : state === 'reserved' || state === 'occupied'
      ? 'BOOKED'
      : state === 'too_small'
        ? 'TOO SMALL'
        : 'UNAVAILABLE';
  context.fillStyle = isAvailable ? '#15803d' : state === 'too_small' ? '#b45309' : '#b91c1c';
  context.beginPath();
  context.roundRect(8, 8, canvas.width - 16, canvas.height - 16, 44);
  context.fill();
  context.fillStyle = '#ffffff';
  context.font = 'bold 96px Arial, sans-serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(text, canvas.width / 2, canvas.height / 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    sizeAttenuation: true,
    toneMapped: false,
  });
  const label = new THREE.Sprite(material);
  label.name = `${text.toLowerCase().replaceAll(' ', '-')}-availability-label`;
  label.scale.set(1, 1 / (canvas.width / canvas.height), 1);
  label.position.y = 0.16;
  label.renderOrder = 10;
  label.userData.itemId = itemId;
  label.userData.modelResources = [texture, material];
  label.userData.aspectRatio = canvas.width / canvas.height;
  return label;
}

export function updateAvailabilityLabelSizes(
  labels: THREE.Sprite[],
  camera: THREE.PerspectiveCamera,
  viewportHeight: number,
): void {
  if (viewportHeight <= 0) return;
  const cameraPosition = camera.getWorldPosition(new THREE.Vector3());
  const effectiveFov = THREE.MathUtils.degToRad(camera.getEffectiveFOV());
  for (const label of labels) {
    const distance = cameraPosition.distanceTo(label.getWorldPosition(new THREE.Vector3()));
    const worldHeight =
      (AVAILABILITY_LABEL_PIXEL_HEIGHT * 2 * distance * Math.tan(effectiveFov / 2)) /
      viewportHeight;
    const ratio = label.userData.aspectRatio as number;
    label.scale.set(worldHeight * ratio, worldHeight, 1);
  }
}

export function buildUnifiedLayout(
  layout: LayoutDocument & { room: Room },
  catalog: Catalog,
  options: UnifiedLayoutOptions = {},
): THREE.Group {
  const root = new THREE.Group();
  root.name = 'published-layout';
  root.add(buildRoom(layout.room, options.renderer));

  const sourceById = new Map(layout.items.map((item) => [item.id, item]));
  for (const item of layout.items) {
    if (item.parentId && !sourceById.has(item.parentId)) {
      throw new Error(`Item "${item.name}" refers to missing parent "${item.parentId}".`);
    }
  }
  const visiting = new Set<string>();
  const visited = new Set<string>();
  const validateParentChain = (item: Item) => {
    if (visited.has(item.id)) return;
    if (visiting.has(item.id)) throw new Error(`The item hierarchy contains a cycle at "${item.name}".`);
    visiting.add(item.id);
    if (item.parentId) validateParentChain(sourceById.get(item.parentId)!);
    visiting.delete(item.id);
    visited.add(item.id);
  };
  for (const item of layout.items) validateParentChain(item);

  const items = layout.items.map((item) => {
    const definition = catalog.find((type) => type.typeKey === item.typeKey);
    return definition?.wallMounted
      ? snapWallMountedItem(item, layout.room, true, sourceById)
      : item;
  });
  const itemsByParent = new Map<string | null, Item[]>();
  for (const item of items) {
    const siblings = itemsByParent.get(item.parentId) ?? [];
    siblings.push(item);
    itemsByParent.set(item.parentId, siblings);
  }
  const types = new Map(catalog.map((definition) => [definition.typeKey, definition]));

  const addItem = (item: Item, parent: THREE.Object3D) => {
    const definition = types.get(item.typeKey);
    if (!definition) throw new Error(`Missing catalog type "${item.typeKey}" for item "${item.name}".`);
    const group = new THREE.Group();
    group.name = item.name;
    group.position.set(item.posX, item.elevation, item.posZ);
    group.rotation.y = THREE.MathUtils.degToRad(item.rotation);
    group.userData.itemId = item.id;
    group.userData.interactive =
      BOOKABLE_CATEGORIES.some((category) => category === item.category) &&
      (options.interactiveIds?.has(item.id) ?? false);
    group.add(buildCatalogModel({
      item,
      definition,
      interactive: group.userData.interactive,
      state: options.stateFor?.(item),
      selected: options.selectedIds?.has(item.id) ?? false,
      showStateMarker: !options.interactiveIds,
    }));
    if (
      options.interactiveIds &&
      BOOKABLE_CATEGORIES.some((category) => category === item.category)
    ) {
      const state = options.stateFor?.(item);
      if (state) {
        const label = buildAvailabilityLabel(state, item.id);
        label.userData.interactive = group.userData.interactive;
        parent.updateWorldMatrix(true, false);
        const parentWorldY = new THREE.Vector3().setFromMatrixPosition(parent.matrixWorld).y;
        label.position.y = AVAILABILITY_LABEL_HEIGHT - parentWorldY - item.elevation;
        group.add(label);
      }
    }
    parent.add(group);
    for (const child of itemsByParent.get(item.id) ?? []) addItem(child, group);
  };

  for (const item of itemsByParent.get(null) ?? []) addItem(item, root);
  return root;
}

export function findInteractiveItem(hit: THREE.Object3D): string | null {
  let current: THREE.Object3D | null = hit;
  while (current) {
    if (current.userData.interactive && typeof current.userData.itemId === 'string') {
      return current.userData.itemId;
    }
    current = current.parent;
  }
  return null;
}

export function findLayoutItem(hit: THREE.Object3D): string | null {
  let current: THREE.Object3D | null = hit;
  while (current) {
    if (typeof current.userData.itemId === 'string') return current.userData.itemId;
    current = current.parent;
  }
  return null;
}
