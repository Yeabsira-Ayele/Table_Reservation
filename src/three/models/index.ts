import * as THREE from 'three';
import type { Item, ItemCategory, ItemTypeDef } from '@/types/table';
import type { Materials } from '../materials';
import { buildCatalogItem, type ModelBuilder, type ModelBuildOptions } from './buildCatalogModel';

export interface ModelBuildContext {
  item: Item;
  definition: ItemTypeDef;
  interactive?: boolean;
  state?: ModelBuildOptions['state'];
}

export type CatalogModelBuilder = (context: ModelBuildContext) => THREE.Group;

interface RegistryEntry {
  category: ItemCategory;
  build: ModelBuilder;
}

const registry: Readonly<Record<string, RegistryEntry>> = {
  tableForTwo: { category: 'SEATING', build: buildCatalogItem },
  tableForFour: { category: 'SEATING', build: buildCatalogItem },
  groupTable: { category: 'SEATING', build: buildCatalogItem },
  roundTable: { category: 'SEATING', build: buildCatalogItem },
  bistroSet: { category: 'SEATING', build: buildCatalogItem },
  oakBistro: { category: 'SEATING', build: buildCatalogItem },
  diningSet: { category: 'SEATING', build: buildCatalogItem },
  hornChairTable: { category: 'SEATING', build: buildCatalogItem },
  sofa: { category: 'SEATING', build: buildCatalogItem },
  boothSofa: { category: 'SEATING', build: buildCatalogItem },
  bar: { category: 'COMPOUND_SEATING', build: buildCatalogItem },
  openKitchen: { category: 'COMPOUND_SEATING', build: buildCatalogItem },
  kitchen: { category: 'DECOR', build: buildCatalogItem },
  toilet: { category: 'DECOR', build: buildCatalogItem },
  entrance: { category: 'DECOR', build: buildCatalogItem },
  featureWall: { category: 'DECOR', build: buildCatalogItem },
  videoWall: { category: 'DECOR', build: buildCatalogItem },
  plants: { category: 'DECOR', build: buildCatalogItem },
  partitions: { category: 'DECOR', build: buildCatalogItem },
  pumpkinChair: { category: 'DECOR', build: buildCatalogItem },
  hornChair: { category: 'DECOR', build: buildCatalogItem },
  barSeat: { category: 'SEAT', build: buildCatalogItem },
  kitchenDoor: { category: 'DECOR', build: buildCatalogItem },
};

/** Builders are selected by the catalog's modelBuilder key. */
export const MODEL_BUILDERS: Readonly<Record<string, ModelBuilder>> = Object.fromEntries(
  Object.entries(registry).map(([key, entry]) => [key, entry.build]),
);

export function buildCatalogModel(context: ModelBuildContext): THREE.Group {
  const builder = MODEL_BUILDERS[context.definition.modelBuilder];
  if (!builder) {
    throw new Error(`No 3D model builder registered for "${context.definition.modelBuilder}".`);
  }
  return builder(context);
}

function legacyDefinition(modelBuilder: string): ItemTypeDef {
  return {
    typeKey: modelBuilder,
    label: modelBuilder,
    category: registry[modelBuilder]?.category ?? 'DECOR',
    defaultSize: { width: 1.2, depth: 0.9, height: 0.8 },
    minSize: { width: 0.1, depth: 0.1, height: 0.1 },
    maxSize: { width: 20, depth: 10, height: 10 },
    defaultChairs: 2,
    modelBuilder,
  };
}

function legacyItem(modelBuilder: string, category: ItemCategory): Item {
  return {
    id: modelBuilder,
    typeKey: modelBuilder,
    category,
    name: modelBuilder,
    parentId: null,
    posX: 0,
    posZ: 0,
    elevation: 0,
    rotation: 0,
    width: 1.2,
    depth: 0.9,
    height: 0.8,
    variant: null,
    color: null,
    props: null,
    chairCount: 2,
    shape: 'rect',
    status: 'AVAILABLE',
    zoneId: null,
    retiredAt: null,
    createdAt: '',
    updatedAt: '',
  };
}

export interface BuildContext {
  M: Materials;
}

export interface ModelDef {
  build: (context: BuildContext) => THREE.Group;
  env: number;
}

/** Legacy scene-editor bridge; the published-layout renderer uses buildCatalogModel(). */
export const MODELS: Readonly<Record<string, ModelDef>> = Object.fromEntries(
  Object.keys(MODEL_BUILDERS).map((key) => [
    key,
    {
      build: () => buildCatalogModel({
        item: legacyItem(key, registry[key]!.category),
        definition: legacyDefinition(key),
      }),
      env: 0,
    },
  ]),
);
