import * as THREE from 'three';
import {
  buildOriginalDiningChair,
  buildOriginalDiningTable,
  createDiningSetMaterials,
} from '../../components/DiningSet';
import { cachedModel, type BuildSpec } from './spec';

export const NATIVE = { width: 1.34, depth: 1.34, height: 0.752 };
export const CHAIR_NATIVE = { width: 0.46, depth: 0.44, height: 0.74 };
export type { BuildSpec } from './spec';

export function buildTable(spec: BuildSpec): THREE.Group {
  return cachedModel('diningSet-table', spec, () => {
    const materials = createDiningSetMaterials();
    return buildOriginalDiningTable(materials);
  }, true);
}

export function buildChair(spec: BuildSpec): THREE.Group {
  return cachedModel('diningSet-chair', spec, () => {
    const materials = createDiningSetMaterials();
    return buildOriginalDiningChair(materials);
  }, true);
}

export function build(spec: BuildSpec): THREE.Group {
  return buildTable(spec);
}
