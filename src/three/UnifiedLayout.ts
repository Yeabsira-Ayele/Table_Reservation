import * as THREE from 'three';
import { BOOKABLE_CATEGORIES, type Catalog, type Item, type LayoutDocument, type Room } from '@/types/table';
import type { UnitState } from './models/buildCatalogModel';
import { buildCatalogModel, setCatalogModelSelected } from './models';
import { buildRoom } from './UnifiedRoom';
import { snapWallMountedItem } from '@/lib/threeLib/room';
import { readWaiterProps } from '@/lib/waiterProps';
import {
  buildWaiter,
  createWaiterMaterials,
  WaiterAgent,
  type WaiterMaterials,
  type WaiterRig,
} from './components/Waiter';

const AVAILABILITY_LABEL_HEIGHT = 1.15;
const AVAILABILITY_LABEL_PIXEL_HEIGHT = 13;

export interface UnifiedLayoutOptions {
  interactiveIds?: ReadonlySet<string>;
  selectedIds?: ReadonlySet<string>;
  stateFor?: (item: Item) => UnitState;
  renderer?: THREE.WebGLRenderer;
}

function drawAvailabilityLabel(
  context: CanvasRenderingContext2D,
  state: UnitState,
  selected: boolean,
): string {
  context.imageSmoothingEnabled = false;
  const isAvailable = state === 'available';
  const isLoading = state === 'loading';
  const isSelected = isAvailable && selected;
  const text = isLoading
    ? 'LOADING'
    : isSelected
      ? 'SELECTED'
      : isAvailable
        ? 'AVAILABLE'
        : state === 'reserved' || state === 'occupied'
          ? 'BOOKED'
          : state === 'too_small'
            ? 'TOO SMALL'
            : 'UNAVAILABLE';
  context.clearRect(0, 0, 640, 192);
  context.fillStyle = isLoading
    ? '#6b7280'
    : isSelected
      ? '#b45309'
      : isAvailable
        ? '#15803d'
        : state === 'too_small'
          ? '#b45309'
          : '#b91c1c';
  context.beginPath();
  context.roundRect(8, 8, 624, 176, 44);
  context.fill();
  context.fillStyle = '#ffffff';
  context.font = 'bold 96px Arial, sans-serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(text, 320, 96);
  return text;
}

function buildAvailabilityLabel(state: UnitState, itemId: string, selected: boolean): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 192;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Could not create an availability label.');
  const text = drawAvailabilityLabel(context, state, selected);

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
  label.userData.renderedKey = `${state}:${selected}`;
  return label;
}

export function updateUnifiedLayoutInteraction(
  root: THREE.Group,
  stateFor: (itemId: string) => UnitState,
  interactiveIds: ReadonlySet<string>,
  selectedIds: ReadonlySet<string>,
  active = true,
): THREE.Sprite[] {
  const labels: THREE.Sprite[] = [];
  root.traverse((object) => {
    if (!(object instanceof THREE.Group) || !object.userData.availabilityItem) return;
    const itemId = object.userData.itemId as string;
    const state = active ? stateFor(itemId) : 'unavailable';
    const selected = state === 'available' && selectedIds.has(itemId);
    const interactive = active && interactiveIds.has(itemId);
    object.userData.interactive = interactive;

    const model = object.userData.model as THREE.Group | undefined;
    if (model) setCatalogModelSelected(model, selected);

    let label = object.userData.availabilityLabel as THREE.Sprite | undefined;
    if (!label && active) {
      label = buildAvailabilityLabel(state, itemId, selected);
      label.position.y = object.userData.availabilityLabelY as number;
      object.userData.availabilityLabel = label;
      object.add(label);
    }
    if (!label) return;
    label.visible = active;
    label.userData.interactive = interactive;
    labels.push(label);
    if (!active) return;
    const key = `${state}:${selected}`;
    if (label.userData.renderedKey === key) return;
    const material = label.material as THREE.SpriteMaterial;
    const canvas = material.map?.image as HTMLCanvasElement | undefined;
    const context = canvas?.getContext('2d');
    if (!context) return;
    label.name = `${drawAvailabilityLabel(context, state, selected).toLowerCase().replaceAll(' ', '-')}-availability-label`;
    label.userData.renderedKey = key;
    if (material.map) material.map.needsUpdate = true;
  });
  return labels;
}

export function updateAvailabilityLabelSizes(
  labels: THREE.Sprite[],
  camera: THREE.PerspectiveCamera,
  viewportHeight: number,
): void {
  if (viewportHeight <= 0) return;
  const cameraPosition = camera.getWorldPosition(new THREE.Vector3());
  const labelPosition = new THREE.Vector3();
  const effectiveFov = THREE.MathUtils.degToRad(camera.getEffectiveFOV());
  for (const label of labels) {
    const distance = cameraPosition.distanceTo(label.getWorldPosition(labelPosition));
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
    if (
      item.typeKey === 'waiter' &&
      (item.status === 'UNAVAILABLE' || Boolean(item.retiredAt))
    ) {
      return null;
    }
    const definition = catalog.find((type) => type.typeKey === item.typeKey);
    return definition?.wallMounted
      ? snapWallMountedItem(item, layout.room, true, sourceById)
      : item;
  }).filter((item): item is Item => item !== null);
  const itemsByParent = new Map<string | null, Item[]>();
  for (const item of items) {
    const siblings = itemsByParent.get(item.parentId) ?? [];
    siblings.push(item);
    itemsByParent.set(item.parentId, siblings);
  }
  const types = new Map(catalog.map((definition) => [definition.typeKey, definition]));
  const waiterActors: Array<{ rig: WaiterRig; agent: WaiterAgent | null }> = [];
  let waiterMaterials: WaiterMaterials | null = null;

  const addItem = (item: Item, parent: THREE.Object3D) => {
    const definition = types.get(item.typeKey);
    if (item.typeKey === 'waiter') {
      waiterMaterials ??= createWaiterMaterials();
      const rig = buildWaiter(waiterMaterials);
      rig.group.name = item.name;
      rig.group.position.set(item.posX, item.elevation, item.posZ);
      rig.group.rotation.y = THREE.MathUtils.degToRad(item.rotation);
      rig.group.scale.set(item.width / 0.5, item.height / 1.7, item.depth / 0.5);
      rig.group.userData.itemId = item.id;
      rig.group.userData.interactive = false;
      parent.add(rig.group);

      const props = readWaiterProps(item.props);
      let agent: WaiterAgent | null = null;
      if (props.behavior === 'wander') {
        const waypoints = Array.from({ length: 16 }, () => {
          const angle = Math.random() * Math.PI * 2;
          const radius = Math.sqrt(Math.random()) * props.wanderRadius;
          return new THREE.Vector3(
            item.posX + Math.cos(angle) * radius,
            item.elevation,
            item.posZ + Math.sin(angle) * radius,
          );
        });
        agent = new WaiterAgent(rig, waypoints, props.speed);
      } else if (props.behavior === 'patrol' && props.route.length > 0) {
        const waypoints = props.route.map(({ x, z }) => new THREE.Vector3(x, item.elevation, z));
        agent = new WaiterAgent(
          rig,
          waypoints,
          props.speed,
          'patrol',
          props.route.map(({ pause }) => pause),
        );
      }
      waiterActors.push({ rig, agent });
      for (const child of itemsByParent.get(item.id) ?? []) addItem(child, rig.group);
      return;
    }
    if (!definition) throw new Error(`Missing catalog type "${item.typeKey}" for item "${item.name}".`);

    const group = new THREE.Group();
    group.name = item.name;
    group.position.set(item.posX, item.elevation, item.posZ);
    group.rotation.y = THREE.MathUtils.degToRad(item.rotation);
    group.userData.itemId = item.id;
    group.userData.interactive =
      BOOKABLE_CATEGORIES.some((category) => category === item.category) &&
      (options.interactiveIds?.has(item.id) ?? false);
    const model = buildCatalogModel({
      item,
      definition,
      interactive: group.userData.interactive,
      state: options.stateFor?.(item),
      selected: options.selectedIds?.has(item.id) ?? false,
      showStateMarker: !options.interactiveIds,
    });
    group.userData.model = model;
    group.add(model);
    if (BOOKABLE_CATEGORIES.some((category) => category === item.category)) {
      parent.updateWorldMatrix(true, false);
      const parentWorldY = new THREE.Vector3().setFromMatrixPosition(parent.matrixWorld).y;
      group.userData.availabilityItem = true;
      group.userData.availabilityLabelY = AVAILABILITY_LABEL_HEIGHT - parentWorldY - item.elevation;
    }
    if (options.interactiveIds && group.userData.availabilityItem) {
      const state = options.stateFor?.(item);
      const label = buildAvailabilityLabel(state ?? 'unavailable', item.id, options.selectedIds?.has(item.id) ?? false);
      label.visible = Boolean(state);
      label.userData.interactive = group.userData.interactive;
      label.position.y = group.userData.availabilityLabelY as number;
      group.userData.availabilityLabel = label;
      group.add(label);
    }
    parent.add(group);
    for (const child of itemsByParent.get(item.id) ?? []) addItem(child, group);
  };

  for (const item of itemsByParent.get(null) ?? []) addItem(item, root);
  if (waiterMaterials) root.userData.modelResources = [waiterMaterials];
  const seatedPersonUpdates: Array<(timeSeconds: number) => void> = [];
  root.traverse((object) => {
    const update: unknown = object.userData.updateAnimation;
    if (typeof update === 'function') seatedPersonUpdates.push(update as (timeSeconds: number) => void);
  });
  if (waiterMaterials || seatedPersonUpdates.length > 0) {
    let elapsedSeconds = 0;
    root.userData.updateAnimations = (deltaSeconds: number) => {
      elapsedSeconds += deltaSeconds;
      for (const { rig, agent } of waiterActors) {
        if (agent) agent.update(deltaSeconds);
        else rig.update(deltaSeconds, 0);
      }
      for (const update of seatedPersonUpdates) update(elapsedSeconds);
    };
  }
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
