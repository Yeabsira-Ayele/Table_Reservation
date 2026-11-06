import * as THREE from 'three';
import { buildOriginalGlassPartition, NATIVE_SIZE } from '../../components/GlassPartition';
import { cachedModel, type BuildSpec } from './spec';

export const NATIVE = NATIVE_SIZE;
export type { BuildSpec } from './spec';

export function build(spec: BuildSpec): THREE.Group {
  return cachedModel('glassPartition', spec, buildOriginalGlassPartition, true);
}
