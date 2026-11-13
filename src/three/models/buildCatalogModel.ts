import * as THREE from 'three';
import type { Item, ItemTypeDef } from '@/types/table';
import { seatPositions } from '@/lib/threeLib/seats';
import { buildChair } from './buildChair';
import { createStateMarker } from './marker';
import { buildDetailedComponent, itemComponentId } from '../componentRegistry';
import { buildSeatedPerson } from '../components/seatedPerson';
import {
  addBeam,
  addBox,
  addCylinder,
  addMesh,
  addSphere,
  coneGeometry,
  cylinderGeometry,
  standardMaterial,
  woodMaterial,
} from './primitives';

export type UnitState = 'available' | 'reserved' | 'occupied' | 'too_small' | 'unavailable';

export interface ModelBuildOptions {
  item: Item;
  definition: ItemTypeDef;
  interactive?: boolean;
  state?: UnitState;
  selected?: boolean;
  showStateMarker?: boolean;
  seatedGuestCount?: number;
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

const DARK_WOOD = '#49352a';
const METAL = '#292d30';
const BRASS = '#b68b4d';
const GLASS = '#a8d0d8';
const CUSHION = '#806b5e';
const TABLE_CHAIR_SIZE = { width: 1.125, depth: 1.125, height: 1.875 };
const NAMED_PAINT_COLORS = new Set([
  'white', 'black', 'red', 'green', 'blue', 'brown', 'gray', 'grey', 'tan',
  'beige', 'ivory', 'navy', 'teal', 'orange', 'purple', 'pink', 'yellow',
]);

function validPaintColor(value: string | null): THREE.ColorRepresentation | undefined {
  if (!value) return undefined;
  if (/^#[\da-f]{3}(?:[\da-f]{3})?$/i.test(value) || /^0x[\da-f]{6}$/i.test(value)) return value;
  return NAMED_PAINT_COLORS.has(value.trim().toLocaleLowerCase()) ? value : undefined;
}

function modelColor(item: Item, fallback: string, definition?: ItemTypeDef): THREE.ColorRepresentation {
  const swatch = definition?.variants?.find((variant) => variant.key === item.variant)?.swatch ?? null;
  return validPaintColor(item.color) ?? validPaintColor(swatch) ?? fallback;
}

export function setCatalogModelSelected(model: THREE.Group, selected: boolean): void {
  let selectionMaterials = model.userData.selectionMaterials as Array<{
    material: THREE.MeshStandardMaterial;
    emissive: number;
    emissiveIntensity: number;
  }> | undefined;
  const copies = new Map<THREE.Material, THREE.Material>();
  if (!selectionMaterials && selected) {
    selectionMaterials = [];
    model.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      const clone = (material: THREE.Material) => {
        let copy = copies.get(material);
        if (!copy) {
          copy = material.clone();
          copies.set(material, copy);
          if (copy instanceof THREE.MeshStandardMaterial) {
            selectionMaterials!.push({
              material: copy,
              emissive: copy.emissive.getHex(),
              emissiveIntensity: copy.emissiveIntensity,
            });
          }
        }
        return copy;
      };
      object.material = Array.isArray(object.material)
        ? object.material.map(clone)
        : clone(object.material);
    });
    model.userData.selectionMaterials = selectionMaterials;
  }
  for (const entry of selectionMaterials ?? []) {
    if (selected) {
      entry.material.emissive.set('#f5a623');
      entry.material.emissiveIntensity = 0.3;
    } else {
      entry.material.emissive.setHex(entry.emissive);
      entry.material.emissiveIntensity = entry.emissiveIntensity;
    }
  }
}

function createSeat(options: ModelBuildOptions): THREE.Group {
  const { item } = options;
  const definition = options.definition;
  const componentId = itemComponentId(item, definition);
  const detailed = buildDetailedComponent(componentId, {
    width: item.width,
    depth: item.depth,
    height: item.height,
    variant: item.variant,
    paint: validPaintColor(item.color) ? item.color : null,
  });
  const chair = detailed ?? buildChair({
    width: item.width,
    depth: item.depth,
    height: item.height,
    variant: item.variant,
    color: validPaintColor(item.color) ? item.color : null,
    modelBuilder: options.definition.modelBuilder,
  });
  const group = new THREE.Group();
  group.add(chair);
  if ((options.seatedGuestCount ?? 0) > 0) {
    addSeatedPerson(group, item.height * (options.definition.modelBuilder === 'barSeat' ? 0.62 : detailed ? 0.49 : 0.52));
  }
  return group;
}

type TableStyle = 'classic' | 'bistro' | 'oak' | 'dining' | 'horn';

function tableStyle(item: Item, definition: ItemTypeDef): TableStyle {
  switch (item.variant?.toLocaleLowerCase()) {
    case 'bistro': return 'bistro';
    case 'oak':
    case 'oak-bistro': return 'oak';
    case 'dining':
    case 'dining-set': return 'dining';
    case 'horn':
    case 'horn-chair':
    case 'horn-chair-table': return 'horn';
  }
  switch (definition.modelBuilder) {
    case 'bistroSet': return 'bistro';
    case 'oakBistro': return 'oak';
    case 'diningSet': return 'dining';
    case 'hornChairTable': return 'horn';
    default: return 'classic';
  }
}

function createTable(options: ModelBuildOptions): THREE.Group {
  const { item, definition } = options;
  const group = new THREE.Group();
  const width = item.width;
  const depth = item.depth;
  const height = item.height;
  const topThickness = Math.min(0.12, Math.max(0.035, height * 0.13));
  const topY = height - topThickness / 2;
  const style = tableStyle(item, definition);
  const topPaint = validPaintColor(item.color)
    ?? validPaintColor(definition.variants?.find((variant) => variant.key === item.variant)?.swatch ?? null);
  const componentId = itemComponentId(item, definition);
  const detailedTable = buildDetailedComponent(componentId, {
    width,
    depth,
    height,
    variant: item.variant,
    paint: topPaint ? String(topPaint) : null,
  });
  if (detailedTable) {
    group.add(detailedTable);
    const chairComponentId = componentId === 'bistro-set-table'
      ? 'bistro-set-chair'
      : componentId === 'oak-bistro-table'
        ? 'oak-bistro-chair'
        : 'dining-set-chair';
    const count = item.category === 'COMPOUND_SEATING' || item.category === 'DECOR'
      ? 0
      : item.chairCount ?? definition.defaultChairs ?? 0;
    for (const [seatIndex, [x, z, rotation]] of seatPositions({
      chairCount: count,
      shape: item.shape ?? definition.shape ?? 'rect',
      width,
      depth,
    }).entries()) {
      const chair = buildDetailedComponent(chairComponentId, {
        ...TABLE_CHAIR_SIZE,
        variant: item.variant,
        paint: validPaintColor(item.color) ? item.color : null,
      });
      if (!chair) continue;
      const seatGroup = new THREE.Group();
      seatGroup.position.set(x, 0, z);
      seatGroup.rotation.y = rotation;
      seatGroup.userData.seatIndex = seatIndex;
      seatGroup.add(chair);
      if (seatIndex < (options.seatedGuestCount ?? 0)) {
        addSeatedPerson(seatGroup, TABLE_CHAIR_SIZE.height * 0.49);
      }
      group.add(seatGroup);
    }
    return group;
  }

  const topMaterial = woodMaterial(topPaint, style === 'oak' ? '#b5824f' : style === 'dining' ? '#6d5140' : '#98704d');
  const edgeMaterial = standardMaterial(style === 'dining' ? '#342a24' : DARK_WOOD, 0.58);
  const legMaterial = standardMaterial(style === 'horn' ? '#292d30' : style === 'oak' ? '#714b2d' : '#49372b', 0.52, style === 'horn' ? 0.6 : 0);

  if ((item.shape ?? definition.shape) === 'round') {
    addMesh(
      group,
      cylinderGeometry(),
      topMaterial,
      new THREE.Vector3(0, topY, 0),
      new THREE.Vector3(width / 2, topThickness, depth / 2),
    );
    addMesh(
      group,
      cylinderGeometry(),
      edgeMaterial,
      new THREE.Vector3(0, height - topThickness * 1.4, 0),
      new THREE.Vector3(width * 0.34, topThickness * 0.18, depth * 0.34),
    );
    addCylinder(group, Math.min(width, depth) * 0.07, height - topThickness, legMaterial, 0, (height - topThickness) / 2, 0);
  } else {
    addBox(group, width, topThickness, depth, topMaterial, 0, topY, 0);
    addBox(group, width * 0.88, topThickness * 0.22, depth * 0.88, edgeMaterial, 0, height - topThickness * 1.5, 0);
    const legWidth = Math.min(0.09, width * 0.1, depth * 0.1);
    const legHeight = Math.max(0.04, height - topThickness);
    const insetX = Math.min(legWidth, width * 0.14);
    const insetZ = Math.min(legWidth, depth * 0.14);
    for (const x of [-1, 1]) {
      for (const z of [-1, 1]) {
        const leg = addMesh(
          group,
          coneGeometry(),
          legMaterial,
          new THREE.Vector3(x * (width / 2 - insetX), legHeight / 2, z * (depth / 2 - insetZ)),
          new THREE.Vector3(legWidth / 2, legHeight, legWidth / 2),
        );
        leg.rotation.z = x * -0.035;
      }
    }
  }

  if (style === 'dining') {
    addBox(group, width * 0.62, 0.012, Math.min(0.34, depth * 0.42), standardMaterial('#d6c9b0', 0.85), 0, height - 0.005, 0);
  }

  const count = item.category === 'COMPOUND_SEATING' || item.category === 'DECOR'
    ? 0
    : item.chairCount ?? definition.defaultChairs ?? 0;
  for (const [seatIndex, [x, z, rotation]] of seatPositions({
    chairCount: count,
    shape: item.shape ?? definition.shape ?? 'rect',
    width,
    depth,
  }).entries()) {
    const chair = buildChair({
      ...TABLE_CHAIR_SIZE,
      variant: item.variant,
      color: validPaintColor(item.color) ? item.color : null,
      modelBuilder: definition.modelBuilder,
    });
    const seatGroup = new THREE.Group();
    seatGroup.position.set(x, 0, z);
    seatGroup.rotation.y = rotation;
    seatGroup.userData.seatIndex = seatIndex;
    seatGroup.add(chair);
    if (seatIndex < (options.seatedGuestCount ?? 0)) {
      addSeatedPerson(seatGroup, TABLE_CHAIR_SIZE.height * 0.52);
    }
    group.add(seatGroup);
  }

  return group;
}

function createSofa(options: ModelBuildOptions, booth: boolean): THREE.Group {
  const { item } = options;
  const detailed = buildDetailedComponent(itemComponentId(item, options.definition), {
    width: item.width,
    depth: item.depth,
    height: item.height,
    variant: item.variant,
    paint: validPaintColor(item.color) ? item.color : null,
  });
  if (detailed) {
    const group = new THREE.Group();
    group.add(detailed);
    addSofaGuests(group, item, options.seatedGuestCount ?? 0);
    return group;
  }
  const group = new THREE.Group();
  const width = item.width;
  const depth = item.depth;
  const height = item.height;
  const color = modelColor(item, booth ? '#58625c' : '#846b5c', options.definition);
  const fabric = standardMaterial(color, 0.9);
  const frame = standardMaterial(booth ? '#48372d' : '#5a4639', 0.7);
  const foot = standardMaterial(METAL, 0.42, 0.65);
  const seatHeight = height * 0.34;
  const cushionHeight = height * 0.14;
  const backDepth = depth * 0.18;

  addBox(group, width * 0.96, height * 0.19, depth * 0.84, frame, 0, height * 0.12, 0);
  addBox(group, width * 0.96, seatHeight, depth * 0.76, fabric, 0, seatHeight / 2, depth * 0.03);
  addBox(group, width * 0.92, height * 0.53, backDepth, fabric, 0, height * 0.55, -depth * 0.39);
  for (const side of [-1, 1]) {
    addBox(group, width * 0.09, height * 0.48, depth * 0.72, booth ? frame : fabric, side * width * 0.455, height * 0.36, depth * 0.03);
    addBox(group, width * 0.035, height * 0.1, depth * 0.035, foot, side * width * 0.4, height * 0.05, depth * 0.33);
  }

  const cushions = Math.max(1, Math.min(item.chairCount ?? 2, 8));
  const cushionWidth = width * 0.82 / cushions;
  for (let index = 0; index < cushions; index += 1) {
    const x = -width * 0.41 + cushionWidth * (index + 0.5);
    addBox(group, cushionWidth * 0.94, cushionHeight, depth * 0.55, fabric, x, seatHeight + cushionHeight / 2, depth * 0.08);
    if (booth) {
      addBox(group, cushionWidth * 0.95, height * 0.035, depth * 0.035, frame, x, height * 0.57, -depth * 0.29);
    }
  }
  addSofaGuests(group, item, options.seatedGuestCount ?? 0);
  return group;
}

function addSeatedPerson(chair: THREE.Group, seatHeight: number): void {
  const person = buildSeatedPerson({ seatHeight });
  person.group.userData.seatedPerson = true;
  person.group.userData.updateAnimation = person.update;
  chair.add(person.group);
}

function addSofaGuests(group: THREE.Group, item: Item, count: number): void {
  const guestCount = Math.max(0, Math.min(4, Math.floor(count)));
  if (!guestCount) return;
  const seatHeight = item.height * 0.46;
  const spacing = guestCount > 1 ? Math.min(0.85, (item.width * 0.72) / (guestCount - 1)) : 0;
  for (let index = 0; index < guestCount; index += 1) {
    const person = buildSeatedPerson({ seatHeight });
    person.group.position.x = (index - (guestCount - 1) / 2) * spacing;
    person.group.position.z = item.depth * 0.08;
    person.group.userData.seatedPerson = true;
    person.group.userData.updateAnimation = person.update;
    group.add(person.group);
  }
}

function createBar(item: Item): THREE.Group {
  const group = new THREE.Group();
  const width = item.width;
  const depth = item.depth;
  const height = item.height;
  const bodyHeight = height * 0.68;
  const body = standardMaterial('#604632', 0.65);
  const top = woodMaterial(validPaintColor(item.color), '#9b7655');
  const metal = standardMaterial(METAL, 0.36, 0.7);
  const glow = new THREE.MeshBasicMaterial({ color: '#ffc77d' });

  addBox(group, width, bodyHeight, depth, body, 0, bodyHeight / 2, 0);
  addBox(group, width, height * 0.1, depth, top, 0, height - height * 0.05, 0);
  const panelCount = Math.max(2, Math.ceil(width / 0.8));
  for (let index = 1; index < panelCount; index += 1) {
    const x = -width / 2 + (width * index) / panelCount;
    addBox(group, 0.025, bodyHeight * 0.72, depth * 0.012, standardMaterial('#ad906e', 0.65), x, bodyHeight * 0.53, depth / 2 - 0.006);
  }
  const pendantSpacing = 1.6;
  const pendantCount = Math.min(6, Math.max(1, Math.floor((width - 0.4) / pendantSpacing) + 1));
  for (let index = 0; index < pendantCount; index += 1) {
    const x = (index - (pendantCount - 1) / 2) * pendantSpacing;
    addBeam(
      group,
      new THREE.Vector3(x, height * 0.78, -depth * 0.2),
      new THREE.Vector3(x, height * 0.96, -depth * 0.2),
      0.012,
      metal,
    );
    const bulbSize = Math.min(0.12, height * 0.12, depth * 0.3);
    const bulb = addSphere(group, bulbSize, bulbSize, bulbSize, glow, x, height * 0.73, -depth * 0.2);
    bulb.name = 'bar-pendant-glow';
  }
  return group;
}

function createPlants(item: Item): THREE.Group {
  const group = new THREE.Group();
  const radius = Math.min(item.width, item.depth) / 2;
  const pot = standardMaterial('#76533b', 0.82);
  const soil = standardMaterial('#332c25', 0.98);
  const leaf = standardMaterial(modelColor(item, '#557b50'), 0.78);
  addCylinder(group, radius * 0.62, item.height * 0.28, pot, 0, item.height * 0.14, 0, 18);
  addCylinder(group, radius * 0.54, item.height * 0.025, soil, 0, item.height * 0.285, 0, 18);
  for (let index = 0; index < 7; index += 1) {
    const angle = (index * Math.PI * 2) / 7;
    const x = Math.cos(angle) * radius * 0.37;
    const z = Math.sin(angle) * radius * 0.37;
    addBeam(
      group,
      new THREE.Vector3(0, item.height * 0.29, 0),
      new THREE.Vector3(x, item.height * (0.65 + (index % 2) * 0.06), z),
      Math.max(0.008, radius * 0.035),
      leaf,
    );
    const leafMesh = addSphere(group, radius * 0.24, item.height * 0.25, radius * 0.2, leaf, x, item.height * (0.72 + (index % 2) * 0.045), z);
    leafMesh.rotation.y = angle;
  }
  return group;
}

function createKitchen(item: Item): THREE.Group {
  const group = new THREE.Group();
  const carcass = standardMaterial('#e6e0d5', 0.78);
  const fronts = standardMaterial('#777d78', 0.55);
  const counter = standardMaterial('#4e5353', 0.32);
  const metal = standardMaterial('#373b3d', 0.38, 0.72);
  const baseHeight = item.height * 0.46;
  addBox(group, item.width, baseHeight, item.depth * 0.88, carcass, 0, baseHeight / 2, 0);
  addBox(group, item.width, item.height * 0.07, item.depth, counter, 0, item.height * 0.5, 0);
  const cabinets = Math.max(2, Math.min(8, Math.ceil(item.width / 0.75)));
  for (let index = 0; index < cabinets; index += 1) {
    const panelWidth = item.width / cabinets;
    const x = -item.width / 2 + panelWidth * (index + 0.5);
    addBox(group, panelWidth * 0.88, baseHeight * 0.78, 0.025, fronts, x, baseHeight * 0.48, item.depth * 0.445);
    addBox(group, 0.018, baseHeight * 0.52, 0.025, metal, x + panelWidth * 0.27, baseHeight * 0.48, item.depth * 0.46);
  }
  if (item.height > 1.3) {
    addBox(group, item.width * 0.9, item.height * 0.34, item.depth * 0.13, carcass, 0, item.height * 0.81, -item.depth * 0.34);
    addBox(group, item.width * 0.93, item.height * 0.035, item.depth * 0.17, counter, 0, item.height * 0.64, -item.depth * 0.32);
  }
  return group;
}

function createToilet(item: Item): THREE.Group {
  const group = new THREE.Group();
  const ceramic = standardMaterial('#f1eee8', 0.24);
  const seat = standardMaterial('#d9d5ce', 0.34);
  const tankHeight = item.height * 0.48;
  addBox(group, item.width * 0.48, tankHeight, item.depth * 0.22, ceramic, 0, tankHeight / 2, -item.depth * 0.34);
  const radius = Math.min(item.width, item.depth);
  addCylinder(group, radius * 0.16, item.height * 0.2, ceramic, 0, tankHeight + item.height * 0.1, -item.depth * 0.34, 20);
  addCylinder(group, radius * 0.25, item.height * 0.09, seat, 0, item.height * 0.37, item.depth * 0.12, 32);
  addCylinder(group, radius * 0.22, item.height * 0.025, seat, 0, item.height * 0.43, item.depth * 0.12, 24);
  return group;
}

function createDoorFrame(item: Item): THREE.Group {
  const group = new THREE.Group();
  const frame = standardMaterial(item.typeKey.toLocaleLowerCase().includes('entrance') ? BRASS : '#5e5041', 0.28, 0.68);
  const width = Math.min(0.09, item.width * 0.12);
  addBox(group, width, item.height, item.depth, frame, -item.width / 2 + width / 2, item.height / 2, 0);
  addBox(group, width, item.height, item.depth, frame, item.width / 2 - width / 2, item.height / 2, 0);
  addBox(group, item.width, width, item.depth, frame, 0, item.height - width / 2, 0);
  return group;
}

function createWallFeature(item: Item, video: boolean): THREE.Group {
  const group = new THREE.Group();
  const backing = standardMaterial(video ? '#222629' : modelColor(item, '#d7c8ae'), video ? 0.26 : 0.8, video ? 0.18 : 0);
  const frame = standardMaterial(video ? '#333638' : '#765841', 0.48, video ? 0.55 : 0.05);
  addBox(group, item.width, item.height, item.depth, frame, 0, item.height / 2, 0);
  addBox(group, item.width * 0.94, item.height * 0.92, item.depth * 0.42, backing, 0, item.height / 2, item.depth * 0.27);
  if (video) {
    const screen = new THREE.MeshBasicMaterial({ color: modelColor(item, '#38505c') });
    addBox(group, item.width * 0.86, item.height * 0.78, item.depth * 0.025, screen, 0, item.height * 0.52, item.depth * 0.46);
  } else {
    const slats = Math.max(3, Math.min(32, Math.ceil(item.width / 0.12)));
    const slatMaterial = standardMaterial('#987958', 0.76);
    for (let index = 0; index < slats; index += 1) {
      const x = -item.width * 0.43 + (item.width * 0.86 * index) / Math.max(1, slats - 1);
      addBox(group, Math.min(0.035, item.width / slats * 0.45), item.height * 0.84, item.depth * 0.1, slatMaterial, x, item.height * 0.5, item.depth * 0.43);
    }
  }
  return group;
}

function createPartition(item: Item): THREE.Group {
  const group = new THREE.Group();
  const frame = standardMaterial('#443b34', 0.5, 0.22);
  const glass = new THREE.MeshStandardMaterial({ color: GLASS, roughness: 0.16, metalness: 0.12, transparent: true, opacity: 0.28, depthWrite: false });
  addBox(group, item.width, item.height * 0.08, item.depth, frame, 0, item.height * 0.04, 0);
  addBox(group, item.width, item.height * 0.08, item.depth, frame, 0, item.height * 0.96, 0);
  const vertical = Math.min(item.width, item.depth) * 0.1;
  for (const x of [-1, 1]) {
    addBox(group, vertical, item.height, item.depth, frame, x * (item.width / 2 - vertical / 2), item.height / 2, 0);
  }
  const pane = addBox(group, item.width - vertical * 2, item.height * 0.82, Math.min(0.04, item.depth * 0.2), glass, 0, item.height / 2, 0);
  pane.raycast = () => {};
  return group;
}

function createDecor(options: ModelBuildOptions): THREE.Group {
  const { item, definition } = options;
  const detailed = buildDetailedComponent(itemComponentId(item, definition), {
    width: item.width,
    depth: item.depth,
    height: item.height,
    variant: item.variant,
    paint: validPaintColor(item.color) ? item.color : null,
  });
  if (detailed) return detailed;
  switch (definition.modelBuilder) {
    case 'plants':
    case 'yarrowBouquet':
    case 'flowerVase':
    case 'arecaPalm':
    case 'braidedFicus':
    case 'lushFicus':
      return createPlants(item);
    case 'kitchen':
    case 'openKitchen':
      return createKitchen(item);
    case 'toilet':
      return createToilet(item);
    case 'entrance':
    case 'kitchenDoor':
      return createDoorFrame(item);
    case 'featureWall':
      return createWallFeature(item, false);
    case 'videoWall':
      return createWallFeature(item, true);
    case 'partitions':
      return buildDetailedComponent(itemComponentId(item, definition), {
        width: item.width,
        depth: item.depth,
        height: item.height,
        variant: item.variant,
        paint: validPaintColor(item.color) ? item.color : null,
      }) ?? createPartition(item);
    default: {
      const group = new THREE.Group();
      const body = standardMaterial(modelColor(item, CUSHION), 0.78);
      addBox(group, item.width, item.height, item.depth, body, 0, item.height / 2, 0);
      return group;
    }
  }
}

function buildModel(options: ModelBuildOptions): THREE.Group {
  const { item, definition } = options;
  switch (definition.modelBuilder) {
    case 'bar':
      return createBar(item);
    case 'sofa':
      return createSofa(options, false);
    case 'boothSofa':
      return createSofa(options, true);
    case 'curvedBooth': {
      const detailed = buildDetailedComponent(itemComponentId(item, definition), {
        width: item.width,
        depth: item.depth,
        height: item.height,
        variant: item.variant,
        paint: validPaintColor(item.color) ? item.color : null,
      });
      if (detailed) return detailed;
      return createDecor(options);
    }
    case 'barSeat':
    case 'hornChair':
    case 'pumpkinChair':
      return createSeat(options);
    case 'tableForTwo':
    case 'tableForFour':
    case 'groupTable':
    case 'decorativeTable':
    case 'roundTable':
    case 'bistroSet':
    case 'oakBistro':
    case 'diningSet':
    case 'hornChairTable':
      return createTable(options);
    case 'openKitchen':
    case 'kitchen':
    case 'toilet':
    case 'entrance':
    case 'featureWall':
    case 'videoWall':
    case 'plants':
    case 'yarrowBouquet':
    case 'flowerVase':
    case 'arecaPalm':
    case 'braidedFicus':
    case 'lushFicus':
    case 'partitions':
    case 'kitchenDoor':
      return createDecor(options);
    default:
      if (item.category === 'SEAT') return createSeat(options);
      if (item.category === 'SEATING' || item.category === 'COMPOUND_SEATING') return createTable(options);
      return createDecor(options);
  }
}

const registry: Readonly<Record<string, ModelBuilder>> = {
  tableForTwo: buildModel,
  tableForFour: buildModel,
  groupTable: buildModel,
  decorativeTable: buildModel,
  roundTable: buildModel,
  bistroSet: buildModel,
  oakBistro: buildModel,
  diningSet: buildModel,
  hornChairTable: buildModel,
  sofa: buildModel,
  boothSofa: buildModel,
  bar: buildModel,
  openKitchen: buildModel,
  kitchen: buildModel,
  toilet: buildModel,
  entrance: buildModel,
  featureWall: buildModel,
  videoWall: buildModel,
  plants: buildModel,
  yarrowBouquet: buildModel,
  flowerVase: buildModel,
  arecaPalm: buildModel,
  braidedFicus: buildModel,
  lushFicus: buildModel,
  partitions: buildModel,
  pumpkinChair: buildModel,
  hornChair: buildModel,
  barSeat: buildModel,
  kitchenDoor: buildModel,
  curvedBooth: buildModel,
};

export const MODEL_BUILDERS = registry;

export function buildCatalogModel(options: ModelBuildOptions): THREE.Group {
  const builder = MODEL_BUILDERS[options.definition.modelBuilder] ?? buildModel;
  const model = builder(options);
  if (
    options.showStateMarker !== false &&
    (options.item.category === 'SEATING' || options.item.category === 'SEAT')
    && ((options.state ?? 'available') !== 'available' || options.interactive)
  ) {
    const isSeat = options.item.category === 'SEAT';
    const marker = createStateMarker(options.state ?? 'available');
    marker.scale.set(isSeat ? 0.9 : 1.35, isSeat ? 0.29 : 0.43, 1);
    marker.position.y = options.item.height + (isSeat
      ? Math.max(0.12, options.item.height * 0.14)
      : Math.max(0.3, options.item.height * 0.4));
    model.add(marker);
  }
  if (options.selected) setCatalogModelSelected(model, true);
  return model;
}

export const buildCatalogItem: ModelBuilder = buildModel;
