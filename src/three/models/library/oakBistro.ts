import * as THREE from 'three';
import {
  buildOriginalOakBistroChair,
  buildOriginalOakBistroTable,
  createOakBistroMaterials,
} from '../../components/OakBistro';
import { cachedModel, type BuildSpec } from './spec';

export const NATIVE = { width: 0.764, depth: 0.764, height: 0.742 };
export const CHAIR_NATIVE = { width: 0.54, depth: 0.6, height: 0.78 };
export type { BuildSpec } from './spec';

export function buildTable(spec: BuildSpec): THREE.Group {
  return cachedModel('oakBistro-table', spec, () => {
    const materials = createOakBistroMaterials();
    return buildOriginalOakBistroTable(materials);
  }, true);
}

export function buildChair(spec: BuildSpec): THREE.Group {
  return cachedModel('oakBistro-chair', spec, () => {
    const materials = createOakBistroMaterials();
    return buildOriginalOakBistroChair(materials);
  }, true);
}

export function build(spec: BuildSpec): THREE.Group {
  return buildTable(spec);
}
