import * as THREE from 'three';
import {
  buildOriginalBistroChair,
  buildOriginalBistroTable,
  createBistroSetMaterials,
} from '../../components/BistroSet';
import { cachedModel, type BuildSpec } from './spec';

export const NATIVE = { width: 0.964, depth: 0.964, height: 0.74 };
export const CHAIR_NATIVE = { width: 0.576, depth: 0.788, height: 0.8 };
export type { BuildSpec } from './spec';

export function buildTable(spec: BuildSpec): THREE.Group {
  return cachedModel('bistroSet-table', spec, () => {
    const { ebony } = createBistroSetMaterials();
    return buildOriginalBistroTable(ebony);
  }, true);
}

export function buildChair(spec: BuildSpec): THREE.Group {
  return cachedModel('bistroSet-chair', spec, () => {
    const { ebony, leather, foot } = createBistroSetMaterials();
    return buildOriginalBistroChair(ebony, leather, foot);
  }, true);
}

export function build(spec: BuildSpec): THREE.Group {
  return buildTable(spec);
}
