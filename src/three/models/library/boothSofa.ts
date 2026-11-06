import * as THREE from 'three';
import { buildOriginalBoothSofa } from '../../components/BoothSofa';
import { cachedModel, type BuildSpec } from './spec';

export const NATIVE = { width: 1.4, depth: 0.68, height: 1 };
export type { BuildSpec } from './spec';

export function build(spec: BuildSpec): THREE.Group {
  return cachedModel('boothSofa', spec, buildOriginalBoothSofa, true);
}
