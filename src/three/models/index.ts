import * as THREE from 'three';
import type { Item, ItemTypeDef } from '@/types/table';
import { buildCatalogItem, type ModelBuilder, type ModelBuildOptions } from './buildCatalogModel';

export interface ModelBuildContext {
  item: Item;
  definition: ItemTypeDef;
  interactive?: boolean;
  state?: ModelBuildOptions['state'];
  selected?: boolean;
}

export type CatalogModelBuilder = (context: ModelBuildContext) => THREE.Group;

const registry: Readonly<Record<string, ModelBuilder>> = {
  tableForTwo: buildCatalogItem,
  tableForFour: buildCatalogItem,
  groupTable: buildCatalogItem,
  roundTable: buildCatalogItem,
  bistroSet: buildCatalogItem,
  oakBistro: buildCatalogItem,
  diningSet: buildCatalogItem,
  hornChairTable: buildCatalogItem,
  sofa: buildCatalogItem,
  boothSofa: buildCatalogItem,
  bar: buildCatalogItem,
  openKitchen: buildCatalogItem,
  kitchen: buildCatalogItem,
  toilet: buildCatalogItem,
  entrance: buildCatalogItem,
  featureWall: buildCatalogItem,
  videoWall: buildCatalogItem,
  plants: buildCatalogItem,
  partitions: buildCatalogItem,
  pumpkinChair: buildCatalogItem,
  hornChair: buildCatalogItem,
  barSeat: buildCatalogItem,
  kitchenDoor: buildCatalogItem,
};

/** Builders are selected by the catalog's modelBuilder key. */
export const MODEL_BUILDERS = registry;

export function buildCatalogModel(context: ModelBuildContext): THREE.Group {
  const builder = MODEL_BUILDERS[context.definition.modelBuilder];
  if (!builder) {
    throw new Error(`No 3D model builder registered for "${context.definition.modelBuilder}".`);
  }
  const model = builder(context);
  if (context.selected) {
    model.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      for (const material of materials) {
        if (material instanceof THREE.MeshStandardMaterial) {
          material.emissive.set('#f5a623');
          material.emissiveIntensity = 0.3;
        }
      }
    });
  }
  return model;
}
