import * as THREE from 'three';
import type { ModelBuildOptions } from './buildCatalogModel';

export {
  buildCatalogItem,
  buildCatalogModel,
  MODEL_BUILDERS,
  setCatalogModelSelected,
} from './buildCatalogModel';
export type {
  ModelBuildOptions,
  ModelBuilder,
  SeatingModelOptions,
  UnitState,
} from './buildCatalogModel';

export type ModelBuildContext = ModelBuildOptions;
export type CatalogModelBuilder = (context: ModelBuildContext) => THREE.Group;
