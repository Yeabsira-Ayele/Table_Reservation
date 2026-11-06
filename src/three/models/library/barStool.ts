import * as THREE from 'three';
import { buildOriginalBarStool, createBarStoolMaterials } from '../../components/BarStools';
import { cachedModel, type BuildSpec } from './spec';

export const NATIVE = { width: 0.46, depth: 0.5, height: 0.965 };
export type { BuildSpec } from './spec';

export function build(spec: BuildSpec): THREE.Group {
  return cachedModel('barStool', spec, () => {
    const { terracotta } = createBarStoolMaterials();
    return buildOriginalBarStool(terracotta);
  }, true);
}
