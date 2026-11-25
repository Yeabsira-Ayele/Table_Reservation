import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import type { Item, ItemTypeDef, Room } from '@/types/table';
import {
  buildUnifiedLayout,
  updateAvailabilityLabelSizes,
  updateUnifiedLayoutInteraction,
} from './UnifiedLayout';
import { buildCatalogModel, MODEL_BUILDERS, type UnitState } from './models/buildCatalogModel';
import { disposeModelResources } from './disposeModelResources';
import {
  buildDetailedComponent,
  catalogComponentId,
  COMPONENT_IDS,
  preloadComponents,
} from './componentRegistry';
import { seatPositions } from '@/lib/threeLib/seats';
import { BookingPeopleLayer } from './BookingPeopleLayer';
import {
  configureTopViewCamera,
  createRestaurantCameraViewController,
  getTopViewCameraPosition,
} from './cameraView';

function installCanvasStub() {
  const context = new Proxy({
    createRadialGradient: () => ({ addColorStop: () => {} }),
    createLinearGradient: () => ({ addColorStop: () => {} }),
    createImageData: (width: number, height: number) => ({
      data: new Uint8ClampedArray(width * height * 4),
    }),
  }, {
    get(target, property) {
      return Reflect.get(target, property) ?? (() => {});
    },
  });
  vi.stubGlobal('document', {
    createElement: () => ({
      width: 0,
      height: 0,
      getContext: () => context,
    }),
  });
}

function createRoom(
  floorFinish: string,
  floorWidth = 10,
  floorDepth = 8,
  wallsHidden = false,
): Room {
  return {
    id: 'room',
    floorWidth,
    floorDepth,
    floorFinish,
    wallHeight: 3.4,
    wallThickness: 0.24,
    wallFinish: '#e5ddd0',
    wallsHidden,
    updatedAt: '',
  };
}

function itemFor(type: ItemTypeDef, id: string, width: number, depth: number, height: number): Item {
  return {
    id,
    typeKey: type.typeKey,
    category: type.category,
    name: type.label,
    parentId: null,
    posX: 0,
    posZ: 0,
    elevation: 0,
    rotation: 0,
    width,
    depth,
    height,
    variant: type.variants?.[0]?.key ?? null,
    color: null,
    props: null,
    chairCount: type.defaultChairs ?? 2,
    shape: type.shape ?? 'rect',
    zoneId: null,
    retiredAt: null,
    createdAt: '',
    updatedAt: '',
  };
}

function typeFor(modelBuilder: string): ItemTypeDef {
  const seat = ['barSeat', 'hornChair', 'pumpkinChair'].includes(modelBuilder);
  const decor = [
    'openKitchen', 'kitchen', 'toilet', 'entrance', 'featureWall', 'videoWall', 'plants',
    'yarrowBouquet', 'flowerVase', 'arecaPalm', 'braidedFicus', 'lushFicus', 'partitions',
    'kitchenDoor', 'decorativeTable', 'waiter',
  ].includes(modelBuilder);
  return {
    typeKey: modelBuilder,
    label: modelBuilder,
    category: seat ? 'SEAT' : decor ? 'DECOR' : modelBuilder === 'bar' ? 'COMPOUND_SEATING' : 'SEATING',
    shape: modelBuilder === 'roundTable' ? 'round' : 'rect',
    defaultSize: { width: 1, depth: 0.9, height: 0.8 },
    minSize: { width: 0.45, depth: 0.4, height: 0.35 },
    maxSize: { width: 5, depth: 4, height: 3 },
    defaultChairs: 4,
    minChairs: 1,
    maxChairs: 8,
    variants: ['bistro', 'oak', 'dining', 'horn-chair'].map((key) => ({ key, label: key })),
    modelBuilder,
  };
}

const states: UnitState[] = ['available', 'reserved', 'occupied', 'too_small', 'unavailable'];

beforeAll(async () => {
  await preloadComponents(COMPONENT_IDS);
});

describe('restaurant camera views', () => {
  it('points the top view directly down with the room depth aligned vertically', () => {
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 250);
    const room = createRoom('oak');

    configureTopViewCamera(camera, room, [], 1);

    expect(camera.position.x).toBe(0);
    expect(camera.position.z).toBe(0);
    expect(camera.up.toArray()).toEqual([0, 0, -1]);
    const direction = camera.getWorldDirection(new THREE.Vector3());
    expect(direction.x).toBeCloseTo(0);
    expect(direction.y).toBeCloseTo(-1);
    expect(direction.z).toBeCloseTo(0);
  });

  it('fits the layout width on portrait screens and accounts for tall objects', () => {
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 250);
    const room = createRoom('oak');
    const tallItem = itemFor(typeFor('roundTable'), 'tall-table', 1, 1, 5);
    const landscape = getTopViewCameraPosition(camera, room, [], 2);
    const portrait = getTopViewCameraPosition(camera, room, [], 0.5);
    const withTallItem = getTopViewCameraPosition(camera, room, [tallItem], 0.5);

    expect(portrait.y).toBeGreaterThan(landscape.y);
    expect(withTallItem.y).toBeGreaterThan(portrait.y);
  });

  it('restores the previous 3D orbit pose after returning from top view', () => {
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 250);
    camera.position.set(12, 10, 14);
    camera.lookAt(1, 0, 2);
    const initialPosition = camera.position.clone();
    const initialUp = camera.up.clone();
    const controls = {
      target: new THREE.Vector3(1, 0, 2),
      enableRotate: true,
      maxPolarAngle: Math.PI / 2.05,
      update() {
        camera.lookAt(this.target);
      },
    };
    const onChange = vi.fn();
    const viewController = createRestaurantCameraViewController(
      camera,
      controls,
      createRoom('oak'),
      () => [],
      controls.maxPolarAngle,
      onChange,
    );

    viewController.setViewMode('top');
    expect(controls.enableRotate).toBe(false);
    expect(camera.getWorldDirection(new THREE.Vector3()).y).toBeCloseTo(-1);
    camera.aspect = 0.5;
    viewController.resize();
    const fittedTopPosition = camera.position.clone();

    viewController.setViewMode('3d');

    expect(camera.position.toArray()).toEqual(initialPosition.toArray());
    expect(camera.up.toArray()).toEqual(initialUp.toArray());
    expect(controls.target.toArray()).toEqual([1, 0, 2]);
    expect(controls.enableRotate).toBe(true);
    expect(controls.maxPolarAngle).toBeCloseTo(Math.PI / 2.05);
    expect(fittedTopPosition.y).toBeGreaterThan(initialPosition.y);
    expect(onChange).toHaveBeenCalledTimes(3);
  });
});

describe('unified restaurant renderer', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('resolves catalog items to reusable detailed furniture builders', () => {
    installCanvasStub();
    expect(catalogComponentId('bistro-set', 'bistroSet', null)).toBe('bistro-set-table');
    expect(catalogComponentId('booth-sofa', 'boothSofa', null)).toBe('booth-sofa');
    expect(catalogComponentId('bar-seat', 'barSeat', null)).toBe('bar-stool');

    const spec = { width: 1.4, depth: 0.68, height: 1, paint: null };
    const first = buildDetailedComponent('booth-sofa', spec)!;
    const second = buildDetailedComponent('booth-sofa', spec)!;
    const firstMesh = first.children.find((child) => child instanceof THREE.Mesh) as THREE.Mesh;
    const secondMesh = second.children.find((child) => child instanceof THREE.Mesh) as THREE.Mesh;
    expect(first.children.length).toBeGreaterThan(4);
    expect(firstMesh.geometry).toBe(secondMesh.geometry);
    expect(new THREE.Box3().setFromObject(first).getSize(new THREE.Vector3()).x).toBeCloseTo(spec.width);

    const differentlySized = buildDetailedComponent('booth-sofa', {
      width: 1.8,
      depth: 0.42,
      height: 0.72,
      paint: null,
    })!;
    const differentSize = new THREE.Box3().setFromObject(differentlySized).getSize(new THREE.Vector3());
    expect(differentSize.x).toBeCloseTo(1.8);
    expect(differentSize.y).toBeCloseTo(0.72);
    expect(differentSize.z).toBeCloseTo(0.42);
    expect(differentlySized.children[0]).not.toBe(first.children[0]);
  });

  it('builds every registered catalog model at min/max sizes with selection on and off', () => {
    installCanvasStub();
    for (const modelBuilder of Object.keys(MODEL_BUILDERS)) {
      const definition = typeFor(modelBuilder);
      for (const size of [definition.minSize, definition.maxSize]) {
        const item = itemFor(definition, modelBuilder, size.width, size.depth, size.height);
        for (const selected of [false, true]) {
          const model = buildCatalogModel({ item, definition, selected });
          expect(model).toBeInstanceOf(THREE.Group);
          model.traverse((object) => {
            if (object instanceof THREE.Mesh) {
              expect(Number.isFinite(object.scale.x) && Number.isFinite(object.scale.y) && Number.isFinite(object.scale.z)).toBe(true);
            }
          });
        }
      }
    }
  });

  it('keeps seated people in a separately updated booking layer', () => {
    installCanvasStub();
    const definition = typeFor('tableForFour');
    const item = itemFor(definition, 'occupied-table', 2.25, 1.35, 1.40625);
    item.chairCount = 4;
    const layout = buildUnifiedLayout(
      { room: createRoom('oak'), items: [item] },
      [definition],
    );
    const anchors: THREE.Group[] = [];
    const environmentPeople: THREE.Object3D[] = [];
    layout.traverse((object) => {
      if (object instanceof THREE.Group && object.userData.bookingSeatAnchor) anchors.push(object);
      if (object.userData.seatedPerson) environmentPeople.push(object);
    });
    const expectedSeats = seatPositions({
      chairCount: item.chairCount,
      shape: item.shape,
      width: item.width,
      depth: item.depth,
    });

    expect(anchors).toHaveLength(4);
    anchors.sort((left, right) => left.userData.seatIndex - right.userData.seatIndex);
    for (const [index, anchor] of anchors.entries()) {
      expect(anchor.position.x).toBeCloseTo(expectedSeats[index]![0]);
      expect(anchor.position.z).toBeCloseTo(expectedSeats[index]![1]);
      expect(anchor.rotation.y).toBeCloseTo(expectedSeats[index]![2]);
    }
    expect(environmentPeople).toHaveLength(0);
    const sharedEnvironmentChildren = [...layout.children];
    const peopleLayer = new BookingPeopleLayer(layout);
    layout.updateMatrixWorld(true);
    peopleLayer.update({ [item.id]: 2 });
    expect(layout.children).toEqual(sharedEnvironmentChildren);
    expect(peopleLayer.group.children).toHaveLength(2);
    const firstPerson = peopleLayer.group.children[0]!;
    peopleLayer.update({ [item.id]: 3 });
    expect(peopleLayer.group.children).toHaveLength(3);
    expect(peopleLayer.group.children[0]).toBe(firstPerson);

    peopleLayer.group.updateMatrixWorld(true);
    for (const person of peopleLayer.group.children) {
      const feet: THREE.Mesh[] = [];
      person.traverse((object) => {
        if (object instanceof THREE.Mesh && object.name === 'seated-person-foot') feet.push(object);
      });
      expect(feet).toHaveLength(2);
      for (const foot of feet) {
        expect(new THREE.Box3().setFromObject(foot).min.y).toBeCloseTo(0, 2);
      }
    }
    peopleLayer.updateAnimations(1 / 60);
    peopleLayer.update({ [item.id]: 1 });
    expect(peopleLayer.group.children).toHaveLength(1);
    expect(peopleLayer.group.children[0]).toBe(firstPerson);
    peopleLayer.dispose();
    disposeModelResources(layout);
  });

  it('repositions only a sofa booking layer when its seated guest count changes', () => {
    installCanvasStub();
    const definition = typeFor('sofa');
    const item = itemFor(definition, 'occupied-sofa', 2.4, 1, 1.1);
    const layout = buildUnifiedLayout(
      { room: createRoom('oak'), items: [item] },
      [definition],
    );
    const peopleLayer = new BookingPeopleLayer(layout);

    layout.updateMatrixWorld(true);
    peopleLayer.update({ [item.id]: 1 });
    const firstPerson = peopleLayer.group.children[0]!;
    expect(firstPerson.position.x).toBeCloseTo(0);

    peopleLayer.update({ [item.id]: 2 });
    expect(peopleLayer.group.children).toHaveLength(2);
    expect(peopleLayer.group.children[0]).toBe(firstPerson);
    expect(firstPerson.position.x).toBeCloseTo(-0.425);
    expect(peopleLayer.group.children[1]!.position.x).toBeCloseTo(0.425);

    peopleLayer.dispose();
    disposeModelResources(layout);
  });

  it('builds the rectangular decorative table without bookable chairs', () => {
    installCanvasStub();
    const definition = {
      ...typeFor('decorativeTable'),
      category: 'DECOR' as const,
      componentId: 'oak-table',
      shape: 'rect' as const,
    };
    const item = {
      ...itemFor(definition, 'decorative-table', 2.25, 1.35, 1.40625),
      chairCount: null,
    };
    const model = buildCatalogModel({ item, definition });
    const sprites: THREE.Sprite[] = [];
    model.traverse((object) => {
      if (object instanceof THREE.Sprite) sprites.push(object);
    });
    const bounds = new THREE.Box3().setFromObject(model);
    const size = bounds.getSize(new THREE.Vector3());

    expect(sprites).toHaveLength(0);
    expect(size.x).toBeCloseTo(item.width, 2);
    expect(size.z).toBeCloseTo(item.depth, 2);
  });

  it('renders only available, active waitresses and disposes their shared scene resources', () => {
    installCanvasStub();
    const definition = typeFor('waiter');
    const active = {
      ...itemFor(definition, 'waitress-active', 0.5, 0.5, 1.7),
      name: 'Waitress',
      rotation: 90,
      status: 'AVAILABLE' as const,
    };
    const unavailable = {
      ...itemFor(definition, 'waitress-unavailable', 0.5, 0.5, 1.7),
      status: 'UNAVAILABLE' as const,
    };
    const retired = {
      ...itemFor(definition, 'waitress-retired', 0.5, 0.5, 1.7),
      retiredAt: '2026-01-01T00:00:00.000Z',
    };
    const layout = buildUnifiedLayout(
      { room: createRoom('oak'), items: [active, unavailable, retired] },
      [],
    );
    const waiterGroups: THREE.Group[] = [];
    layout.traverse((object) => {
      if (object.userData.itemId?.startsWith('waitress-')) waiterGroups.push(object as THREE.Group);
    });

    expect(waiterGroups).toHaveLength(1);
    expect(waiterGroups[0]?.userData.itemId).toBe('waitress-active');
    expect(waiterGroups[0]?.rotation.y).toBeCloseTo(Math.PI / 2);
    expect(typeof layout.userData.updateAnimations).toBe('function');
    layout.userData.updateAnimations(1 / 60);
    expect(layout.userData.modelResources).toHaveLength(1);

    disposeModelResources(layout);
  });

  it('adds unlit availability labels to bookable units in interactive layouts', () => {
    installCanvasStub();
    const definition = typeFor('roundTable');
    const states: Record<string, UnitState> = {
      available: 'available',
      reserved: 'reserved',
      occupied: 'occupied',
      tooSmall: 'too_small',
      unavailable: 'unavailable',
      selected: 'available',
    };
    const items = Object.keys(states).map((id, index) =>
      itemFor(definition, id, 1, 0.9, 0.6 + index * 0.4),
    );
    items[0]!.elevation = 0.25;
    items[1]!.parentId = items[0]!.id;
    const layout = buildUnifiedLayout(
      { room: createRoom('oak'), items },
      [definition],
      {
        interactiveIds: new Set(['available', 'selected']),
        selectedIds: new Set(['selected']),
        stateFor: (item) => states[item.id],
      },
    );
    const labels: THREE.Sprite[] = [];
    const allSprites: THREE.Sprite[] = [];
    layout.traverse((object) => {
      if (!(object instanceof THREE.Sprite)) return;
      allSprites.push(object);
      if (object.name.endsWith('-availability-label')) labels.push(object);
    });
    layout.updateMatrixWorld(true);

    expect(allSprites).toHaveLength(6);
    expect(labels.map((label) => label.name)).toEqual([
      'available-availability-label',
      'booked-availability-label',
      'booked-availability-label',
      'too-small-availability-label',
      'unavailable-availability-label',
      'selected-availability-label',
    ]);
    expect(labels.every((label) => {
      const material = label.material as THREE.SpriteMaterial;
      const texture = material.map!;
      return material.depthTest === false &&
        material.sizeAttenuation === true &&
        material.toneMapped === false &&
        texture.generateMipmaps === false &&
        texture.minFilter === THREE.LinearFilter &&
        texture.magFilter === THREE.LinearFilter;
    })).toBe(true);
    expect(new Set(labels.map((label) =>
      Number(label.getWorldPosition(new THREE.Vector3()).y.toFixed(5)),
    ))).toEqual(new Set([1.15]));
    expect(labels[0]?.userData.interactive).toBe(true);
    expect(labels[1]?.userData.interactive).toBe(false);

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 250);
    const projectedHeights: number[] = [];
    for (const distance of [12, 6, 3]) {
      camera.position.set(0, 0, distance);
      camera.lookAt(0, 0, 0);
      camera.updateMatrixWorld(true);
      updateAvailabilityLabelSizes(labels, camera, 288);
      const label = labels[0]!;
      const labelDistance = camera.position.distanceTo(label.getWorldPosition(new THREE.Vector3()));
      projectedHeights.push(
        Number((
          (label.scale.y * 288) /
          (2 * labelDistance * Math.tan(THREE.MathUtils.degToRad(camera.getEffectiveFOV()) / 2))
        ).toFixed(5)),
      );
    }
    expect(projectedHeights).toEqual([13, 13, 13]);

    disposeModelResources(layout);
  });

  it('shows a loading label instead of unavailable while booking availability is pending', () => {
    installCanvasStub();
    const definition = typeFor('tableForTwo');
    const table = itemFor(definition, 'table', 1.2, 0.9, 0.8);
    const layout = buildUnifiedLayout(
      { room: createRoom('oak'), items: [table] },
      [definition],
      {
        interactiveIds: new Set(),
        stateFor: () => 'loading',
      },
    );
    const label = layout.getObjectByName('loading-availability-label') as THREE.Sprite | undefined;

    expect(label).toBeDefined();
    expect(label?.userData.interactive).toBe(false);

    disposeModelResources(layout);
  });

  it('updates booking states and selection without replacing the item models', () => {
    installCanvasStub();
    const definition = typeFor('tableForTwo');
    const item = itemFor(definition, 'table', 1.2, 0.9, 0.8);
    const layout = buildUnifiedLayout(
      { room: createRoom('oak'), items: [item] },
      [definition],
      {
        interactiveIds: new Set(['table']),
        stateFor: () => 'available',
      },
    );
    const itemGroup = layout.getObjectByName(item.name)!;
    const model = itemGroup.userData.model as THREE.Group;
    const label = itemGroup.userData.availabilityLabel as THREE.Sprite;
    const originalEmissiveValues: number[] = [];
    model.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      for (const material of materials) {
        if (material instanceof THREE.MeshStandardMaterial) {
          originalEmissiveValues.push(material.emissiveIntensity);
        }
      }
    });

    updateUnifiedLayoutInteraction(
      layout,
      () => 'available',
      new Set(['table']),
      new Set(['table']),
    );
    expect(itemGroup.userData.model).toBe(model);
    expect(itemGroup.userData.interactive).toBe(true);
    expect(label.name).toBe('selected-availability-label');

    updateUnifiedLayoutInteraction(layout, () => 'reserved', new Set(), new Set());
    expect(itemGroup.userData.model).toBe(model);
    expect(itemGroup.userData.interactive).toBe(false);
    expect(label.name).toBe('booked-availability-label');

    const restoredEmissiveValues: number[] = [];
    model.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      for (const material of materials) {
        if (material instanceof THREE.MeshStandardMaterial) {
          restoredEmissiveValues.push(material.emissiveIntensity);
        }
      }
    });
    expect(restoredEmissiveValues).toEqual(originalEmissiveValues);
    disposeModelResources(layout);
  });

  it('keeps surrounding chair size independent from table dimensions', () => {
    installCanvasStub();
    const definition = typeFor('hornChairTable');
    const defaultSize = definition.defaultSize;
    const buildChairSize = (width: number, depth: number, height: number) => {
      const model = buildCatalogModel({
        item: itemFor(definition, 'horn-table', width, depth, height),
        definition,
      });
      const chair = model.children[1];
      expect(chair).toBeDefined();
      const size = new THREE.Box3().setFromObject(chair).getSize(new THREE.Vector3());
      return size;
    };

    const defaultChair = buildChairSize(
      defaultSize.width,
      defaultSize.depth,
      defaultSize.height,
    );
    const chairBesideDifferentSizeTable = buildChairSize(
      defaultSize.width * 2,
      defaultSize.depth * 1.5,
      defaultSize.height * 1.25,
    );

    expect(defaultChair.x).toBeCloseTo(1.125);
    expect(defaultChair.z).toBeCloseTo(1.125);
    expect(defaultChair.y).toBeCloseTo(1.875);
    expect(chairBesideDifferentSizeTable.x).toBeCloseTo(defaultChair.x);
    expect(chairBesideDifferentSizeTable.z).toBeCloseTo(defaultChair.z);
    expect(chairBesideDifferentSizeTable.y).toBeCloseTo(defaultChair.y);
  });

  it('adds cached markers to bookable SEAT and sofa items only when needed', () => {
    installCanvasStub();
    const definition = typeFor('tableForTwo');
    const item = itemFor(definition, 'table', 1, 0.8, 0.75);
    const defaultAvailable = buildCatalogModel({ item, definition, state: 'available' });
    const defaultMarkers: THREE.Sprite[] = [];
    defaultAvailable.traverse((object) => {
      if (object instanceof THREE.Sprite) defaultMarkers.push(object);
    });
    expect(defaultMarkers).toHaveLength(0);

    const interactiveAvailable = buildCatalogModel({ item, definition, state: 'available', interactive: true });
    const interactiveMarkers: THREE.Sprite[] = [];
    interactiveAvailable.traverse((object) => {
      if (object instanceof THREE.Sprite) interactiveMarkers.push(object);
    });
    expect(interactiveMarkers).toHaveLength(1);

    let reservedTexture: THREE.Texture | null = null;
    for (const state of states.filter((value) => value !== 'available')) {
      const model = buildCatalogModel({ item, definition, state });
      const markers: THREE.Sprite[] = [];
      model.traverse((object) => {
        if (object instanceof THREE.Sprite) markers.push(object);
      });
      expect(markers).toHaveLength(1);
      expect(markers[0].material).toMatchObject({ depthTest: false, toneMapped: false });
      expect(markers[0].raycast).not.toBe(THREE.Object3D.prototype.raycast);
      if (state === 'reserved') {
        reservedTexture = markers[0].material.map;
        const secondModel = buildCatalogModel({ item, definition, state });
        let secondTexture: THREE.Texture | null = null;
        secondModel.traverse((object) => {
          if (object instanceof THREE.Sprite) secondTexture = object.material.map;
        });
        expect(secondTexture).toBe(reservedTexture);
      }
    }

    let seatMarkerHeight: number | undefined;
    let sofaMarkerHeight: number | undefined;
    for (const modelBuilder of ['barSeat', 'hornChair', 'pumpkinChair', 'sofa', 'boothSofa']) {
      const type = typeFor(modelBuilder);
      const seatItem = itemFor(type, modelBuilder, 1, 0.8, 0.75);
      const model = buildCatalogModel({ item: seatItem, definition: type, state: 'occupied' });
      const markers: THREE.Sprite[] = [];
      model.traverse((object) => {
        if (object instanceof THREE.Sprite) markers.push(object);
      });
      expect(markers).toHaveLength(1);
      expect(markers[0].position.y).toBeGreaterThan(seatItem.height);
      if (seatItem.category === 'SEAT') seatMarkerHeight = markers[0].scale.y;
      else sofaMarkerHeight = markers[0].scale.y;
    }
    expect(seatMarkerHeight).toBeLessThan(sofaMarkerHeight!);
  });

  it('uses the detailed open kitchen without generating duplicate child seats', () => {
    installCanvasStub();
    const definition = { ...typeFor('openKitchen'), category: 'COMPOUND_SEATING' as const };
    const item = { ...itemFor(definition, 'kitchen', 2, 1, 1), chairCount: 6 };
    const model = buildCatalogModel({ item, definition });
    expect(model.name).toBe('openKitchenBar');
    expect(model.getObjectByName('openKitchenBar')).toBe(model);
    expect(model.children.some((child) => child.userData.itemId)).toBe(false);

    const unknownDefinition = { ...definition, modelBuilder: 'unknownCompoundModel' };
    const unknownItem = { ...item, typeKey: unknownDefinition.typeKey };
    const fallbackModel = buildCatalogModel({ item: unknownItem, definition: unknownDefinition });
    expect(fallbackModel.children.some((child) => child instanceof THREE.Group)).toBe(false);
  });

  it('keeps bar pendant spacing fixed and uses no per-bar point lights', () => {
    installCanvasStub();
    const definition = typeFor('bar');
    const size = definition.maxSize;
    const model = buildCatalogModel({
      item: itemFor(definition, 'bar', size.width, size.depth, size.height),
      definition,
    });
    const pendantPositions: number[] = [];
    let pointLights = 0;
    model.traverse((object) => {
      if (object.name === 'bar-pendant-glow') pendantPositions.push(object.position.x);
      if (object instanceof THREE.PointLight) pointLights += 1;
    });
    pendantPositions.sort((a, b) => a - b);
    expect(pendantPositions.length).toBeGreaterThan(1);
    expect(pointLights).toBe(0);
    for (let index = 1; index < pendantPositions.length; index += 1) {
      expect(pendantPositions[index] - pendantPositions[index - 1]).toBeCloseTo(1.6);
    }
  });

  it('builds each floor finish, wall visibility, and small/large room dimensions', () => {
    installCanvasStub();
    const rooms = [
      createRoom('wood', 4, 3),
      createRoom('oak', 4, 3),
      createRoom('polished', 4, 3),
      createRoom('unrecognized-finish', 24, 18),
      createRoom('oak', 24, 18, true),
    ];
    for (const room of rooms) {
      const layout = buildUnifiedLayout({ room, items: [] }, [], {});
      const floor = layout.getObjectByName('room-floor') as THREE.Mesh;
      const bounds = new THREE.Box3().setFromObject(floor);
      expect(bounds.getSize(new THREE.Vector3()).x).toBeCloseTo(room.floorWidth);
      expect(bounds.getSize(new THREE.Vector3()).z).toBeCloseTo(room.floorDepth);
      const walls = layout.getObjectByName('room-walls');
      expect(walls?.visible).toBe(!room.wallsHidden);
      expect(layout.getObjectByName('room-wall-south')).toBeTruthy();
      expect(layout.getObjectByName('room-wall-north')).toBeTruthy();
      const material = floor.material as THREE.MeshStandardMaterial;
      if (room.floorFinish === 'oak' || room.floorFinish === 'polished') {
        expect(material.map?.repeat.x).toBe(1);
        expect(material.map?.repeat.y).toBe(1);
      } else {
        expect(material.map).toBeNull();
      }
    }

    const smallLayout = buildUnifiedLayout({ room: rooms[0], items: [] }, [], {});
    const largeLayout = buildUnifiedLayout({ room: rooms[3], items: [] }, [], {});
    const wallPostPositions = (layout: THREE.Group) => {
      const wall = layout.getObjectByName('room-wall-west');
      const positions: number[] = [];
      wall?.traverse((object) => {
        if (object.name === 'glass-wall-post') positions.push(object.position.z);
      });
      return positions.sort((a, b) => a - b);
    };
    const smallPosts = wallPostPositions(smallLayout);
    const largePosts = wallPostPositions(largeLayout);
    expect(largePosts.length).toBeGreaterThan(smallPosts.length);
    for (const positions of [smallPosts, largePosts]) {
      for (let index = 1; index < positions.length; index += 1) {
        expect(positions[index] - positions[index - 1]).toBeLessThanOrEqual(2.5);
        expect(positions[index] - positions[index - 1]).toBeGreaterThanOrEqual(0.5);
      }
    }

    const north = smallLayout.getObjectByName('room-wall-north');
    let plasterThickness: number | undefined;
    north?.traverse((object) => {
      if (object.name === 'plaster-wall-panel' && object instanceof THREE.Mesh) {
        plasterThickness = object.geometry.parameters.depth;
      }
    });
    expect(plasterThickness).toBeCloseTo(rooms[0].wallThickness);
    const south = smallLayout.getObjectByName('room-wall-south');
    let entranceWidth: number | undefined;
    south?.traverse((object) => {
      if (object.name === 'entrance-threshold' && object instanceof THREE.Mesh) {
        entranceWidth = object.geometry.parameters.width;
      }
    });
    expect(entranceWidth).toBeCloseTo(Math.min(3, rooms[0].floorWidth * 0.6));
    const glass = smallLayout.getObjectByName('room-walls');
    let nonRaycastGlassCount = 0;
    glass?.traverse((object) => {
      if (
        object instanceof THREE.Mesh
        && (object.name === 'glass-wall-pane' || object.name === 'entrance-transom')
        && object.raycast !== THREE.Object3D.prototype.raycast
      ) {
        nonRaycastGlassCount += 1;
      }
    });
    expect(nonRaycastGlassCount).toBeGreaterThan(0);
  });

  it('shares floor and plaster textures across room sizes and retains cached textures on scene disposal', () => {
    installCanvasStub();
    const oakSmall = buildUnifiedLayout({ room: createRoom('oak', 4, 3), items: [] }, [], {});
    const oakLarge = buildUnifiedLayout({ room: createRoom('oak', 24, 18), items: [] }, [], {});
    const polishedSmall = buildUnifiedLayout({ room: createRoom('polished', 4, 3), items: [] }, [], {});
    const polishedLarge = buildUnifiedLayout({ room: createRoom('polished', 24, 18), items: [] }, [], {});
    const plasterSmall = oakSmall.getObjectByName('plaster-wall-panel') as THREE.Mesh;
    const plasterLarge = oakLarge.getObjectByName('plaster-wall-panel') as THREE.Mesh;
    const mapOf = (object: THREE.Object3D) => (object as THREE.Mesh).material as THREE.MeshStandardMaterial;
    const oakMap = ((oakSmall.getObjectByName('room-floor') as THREE.Mesh).material as THREE.MeshStandardMaterial).map!;
    const oakLargeMap = ((oakLarge.getObjectByName('room-floor') as THREE.Mesh).material as THREE.MeshStandardMaterial).map!;
    const polishedMaterial = (polishedSmall.getObjectByName('room-floor') as THREE.Mesh).material as THREE.MeshPhysicalMaterial;
    const polishedLargeMaterial = (polishedLarge.getObjectByName('room-floor') as THREE.Mesh).material as THREE.MeshPhysicalMaterial;
    const plasterMap = mapOf(plasterSmall).map!;

    expect(oakMap).toBe(oakLargeMap);
    expect(polishedMaterial.map).toBe(polishedLargeMaterial.map);
    expect(polishedMaterial.roughnessMap).toBe(polishedLargeMaterial.roughnessMap);
    expect(plasterMap).toBe(mapOf(plasterLarge).map);
    const oakUvs = (oakSmall.getObjectByName('room-floor') as THREE.Mesh).geometry.getAttribute('uv');
    const oakLargeUvs = (oakLarge.getObjectByName('room-floor') as THREE.Mesh).geometry.getAttribute('uv');
    expect(Math.max(...Array.from({ length: oakUvs.count }, (_, index) => oakUvs.getX(index)))).toBeCloseTo(1);
    expect(Math.max(...Array.from({ length: oakLargeUvs.count }, (_, index) => oakLargeUvs.getX(index)))).toBeCloseTo(6);

    const seat = itemFor(typeFor('tableForFour'), 'table', 1.2, 1, 0.9);
    const woodModel = buildCatalogModel({ item: seat, definition: typeFor('tableForFour') });
    const woodTexture = (() => {
      let texture: THREE.Texture | null = null;
      woodModel.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          const material = object.material as THREE.MeshStandardMaterial;
          texture ??= material.map;
        }
      });
      return texture;
    })();
    const markerModel = buildCatalogModel({
      item: seat,
      definition: typeFor('tableForFour'),
      state: 'reserved',
    });
    let markerTexture: THREE.Texture | null = null;
    markerModel.traverse((object) => {
      if (object instanceof THREE.Sprite) markerTexture = object.material.map;
    });

    const textures = [
      oakMap,
      polishedMaterial.map!,
      polishedMaterial.roughnessMap!,
      plasterMap,
      woodTexture!,
      markerTexture!,
    ];
    const disposeSpies = textures.map((texture) => vi.spyOn(texture, 'dispose'));
    for (const owner of [oakSmall, oakLarge, polishedSmall, polishedLarge, woodModel, markerModel]) {
      disposeModelResources(owner);
    }
    for (const dispose of disposeSpies) expect(dispose).not.toHaveBeenCalled();
  });
});
