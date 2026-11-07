import * as THREE from 'three';
import { buildOriginalBraidedFicus } from './braidedFicus';
import { fitModelToSpec } from './fitModel';
import type { BuildSpec } from './spec';

export function build(spec: BuildSpec): THREE.Group {
  return fitModelToSpec(buildOriginalBraidedFicus(), spec);
}
