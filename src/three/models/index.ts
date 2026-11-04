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

const BUILDER_CATEGORIES: Readonly<Record<string, ItemCategory>> = {
  tableForTwo: 'SEATING',
  tableForFour: 'SEATING',
  groupTable: 'SEATING',
  roundTable: 'SEATING',
  bistroSet: 'SEATING',
  oakBistro: 'SEATING',
  diningSet: 'SEATING',
  hornChairTable: 'SEATING',
  sofa: 'SEATING',
  boothSofa: 'SEATING',
  bar: 'COMPOUND_SEATING',
  openKitchen: 'COMPOUND_SEATING',
  barSeat: 'SEAT',
  kitchen: 'DECOR',
  toilet: 'DECOR',
  entrance: 'DECOR',
  featureWall: 'DECOR',
  videoWall: 'DECOR',
  plants: 'DECOR',
  partitions: 'DECOR',
  pumpkinChair: 'DECOR',
  hornChair: 'DECOR',
  kitchenDoor: 'DECOR',
  barStools: 'DECOR',
  arecaPalm: 'DECOR',
  braidedFicus: 'DECOR',
  lushFicus: 'DECOR',
  flowerVase: 'DECOR',
  yarrowBouquet: 'DECOR',
  wineGlass: 'DECOR',
};

/** Builders are selected by the catalog's model_builder value, never by a frontend item list. */
export const MODEL_BUILDERS: Readonly<Record<string, ModelBuilder>> = Object.fromEntries(
  Object.keys(BUILDER_CATEGORIES).map((key) => [key, buildCatalogItem]),
);

export function buildCatalogModel(context: ModelBuildContext): THREE.Group {
  const builder = MODEL_BUILDERS[context.definition.model_builder];
  if (!builder) {
    throw new Error(`No 3D model builder registered for "${context.definition.model_builder}".`);
  }
  return builder(context);
}

function legacyDefinition(modelBuilder: string): ItemTypeDef {
  return {
    type_key: modelBuilder,
    label: modelBuilder,
    category: BUILDER_CATEGORIES[modelBuilder] ?? 'DECOR',
    default_size: { width: 1.2, depth: 0.9, height: 0.8 },
    min_size: { width: 0.1, depth: 0.1, height: 0.1 },
    max_size: { width: 20, depth: 10, height: 10 },
    default_chairs: 2,
    model_builder: modelBuilder,
  };
}

function legacyItem(modelBuilder: string, category: ItemCategory): Item {
  return {
    id: modelBuilder,
    type_key: modelBuilder,
    category,
    name: modelBuilder,
    parent_id: null,
    pos_x: 0,
    pos_z: 0,
    elevation: 0,
    rotation: 0,
    width: 1.2,
    depth: 0.9,
    height: 0.8,
    variant: null,
    color: null,
    props: null,
    chair_count: 2,
    shape: 'rect',
    status: 'available',
    zone_id: null,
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
        item: legacyItem(key, legacyDefinition(key).category),
        definition: legacyDefinition(key),
      }),
      env: 0,
    },
  ]),
);
