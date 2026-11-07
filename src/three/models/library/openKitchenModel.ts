import * as THREE from 'three';
import { buildOriginalOpenKitchen } from './openKitchen';
import { fitModelToSpec } from './fitModel';
import type { BuildSpec } from './spec';

export function build(spec: BuildSpec): THREE.Group {
  return fitModelToSpec(buildOriginalOpenKitchen(), spec);
}
