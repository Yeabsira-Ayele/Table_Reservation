import * as THREE from 'three';
import { buildOriginalFlowerVase } from './flowerVase';
import { fitModelToSpec } from './fitModel';
import type { BuildSpec } from './spec';

export function build(spec: BuildSpec): THREE.Group {
  return fitModelToSpec(buildOriginalFlowerVase(), spec);
}
