import * as THREE from 'three';
import { buildOriginalLushFicus } from './lushFicus';
import { fitModelToSpec } from './fitModel';
import type { BuildSpec } from './spec';

export function build(spec: BuildSpec): THREE.Group {
  return fitModelToSpec(buildOriginalLushFicus(), spec);
}
