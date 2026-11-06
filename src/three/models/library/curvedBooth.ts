import * as THREE from 'three';
import {
  buildOriginalCurvedBooth,
  buildOriginalCurvedBoothTable,
  CURVED_BOOTH_NATIVE_SIZE,
  CURVED_BOOTH_TABLE_NATIVE_SIZE,
} from '../../components/CurvedBooth';
import { cachedModel, type BuildSpec } from './spec';

export const NATIVE = CURVED_BOOTH_NATIVE_SIZE;
export const TABLE_NATIVE = CURVED_BOOTH_TABLE_NATIVE_SIZE;
export type { BuildSpec } from './spec';

export function build(spec: BuildSpec): THREE.Group {
  return cachedModel('curvedBooth', spec, buildOriginalCurvedBooth, true);
}

export function buildTable(spec: BuildSpec): THREE.Group {
  return cachedModel('curvedBooth-table', spec, buildOriginalCurvedBoothTable, true);
}
