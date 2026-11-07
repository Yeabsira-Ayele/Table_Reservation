import * as THREE from 'three';
import { buildOriginalVideoWall } from './videoWall';
import { fitModelToSpec } from './fitModel';
import type { BuildSpec } from './spec';

export function build(spec: BuildSpec): THREE.Group {
  return fitModelToSpec(buildOriginalVideoWall(), spec);
}
