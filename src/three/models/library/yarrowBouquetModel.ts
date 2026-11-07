import * as THREE from 'three';
import { buildOriginalYarrowBouquet } from './yarrowBouquet';
import { fitModelToSpec } from './fitModel';
import type { BuildSpec } from './spec';

export function build(spec: BuildSpec): THREE.Group {
  return fitModelToSpec(buildOriginalYarrowBouquet(), spec);
}
