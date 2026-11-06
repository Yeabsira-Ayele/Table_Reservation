import * as THREE from 'three';
import { buildOriginalSlattedDivider, NATIVE_SIZE } from '../../components/SlattedDivider';
import { cachedModel, type BuildSpec } from './spec';

export const NATIVE = NATIVE_SIZE;
export type { BuildSpec } from './spec';

export function build(spec: BuildSpec): THREE.Group {
  return cachedModel('slattedDivider', spec, buildOriginalSlattedDivider, true);
}
