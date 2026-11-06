import * as THREE from 'three';
import { buildOriginalOakTable } from '../../components/OakTable';
import { cachedModel, type BuildSpec } from './spec';

export const NATIVE = { width: 1.2, depth: 0.78, height: 0.776 };
export type { BuildSpec } from './spec';

export function build(spec: BuildSpec): THREE.Group {
  return cachedModel('oakTable', spec, buildOriginalOakTable, true);
}

export function buildTable(spec: BuildSpec): THREE.Group {
  return build(spec);
}
