import * as THREE from 'three';

import type { Materials } from '../materials';

import { buildFloor } from './floor';
import { buildWalls } from './walls';
import { buildEntrance } from './entrance';
import { buildKitchen } from './kitchen';
import { buildToilet } from './toilet';
import { buildBar } from './bar';
import { buildFeatureWall } from './featureWall';
import { buildLighting } from './lighting';

export function buildEnvironment(
  root: THREE.Object3D,
  M: Materials,
) {
  buildLighting(root);
  buildFloor(root, M);
  buildWalls(root, M);
  buildEntrance(root, M);
  buildKitchen(root, M);
  buildToilet(root, M);
  buildBar(root, M);
  buildFeatureWall(root, M);
}