import * as THREE from 'three';
import { buildOriginalArecaPalm } from './arecaPalm';
import { fitModelToSpec } from './fitModel';
import type { BuildSpec } from './spec';

export function build(spec: BuildSpec): THREE.Group {
  return fitModelToSpec(buildOriginalArecaPalm(), spec);
}
