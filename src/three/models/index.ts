import * as THREE from 'three';
import type { Materials } from '../materials';
import { buildHornChair } from '../furniture';
import type { ModelKind } from '@/types/scene';
import { buildArecaPalm } from './ArecaPalm';
import { buildBarStools } from './BarStools';
import { buildBistroSet } from './BistroSet';
import { buildBoothSofa } from './BoothSofa';
import { buildBraidedFicus } from './BraidedFicus';
import { buildDiningSet } from './DiningSet';
import { buildFlowerVase } from './FlowerVase';
import { buildLushFicus } from './LushFicus';
import { buildOakBistro } from './OakBistro';
import { buildPumpkinChair } from './PumpkinChair';
import { buildVideoWall } from './VideoWall';
import { buildWineGlass } from './WineGlass';
import { buildYarrowBouquet } from './YarrowBouquet';

export interface BuildContext {
  /** The restaurant's own shared materials (used by the existing horn chair). */
  M: Materials;
}

export interface ModelDef {
  build: (ctx: BuildContext) => THREE.Group;
  /**
   * Strength of the soft room reflection these models were designed with (the original components set
   * scene.environmentIntensity). 0 = leave the materials alone (the existing horn chair).
   */
  env: number;
}

/** To add a model: write a `buildX(): THREE.Group` (floor at y = 0, centred on x = z = 0), then add it here,
 *  to MODEL_KINDS in types/scene.ts and to CATALOG in lib/sceneCatalog.ts. */
export const MODELS: Record<ModelKind, ModelDef> = {
  hornChair: { build: ({ M }) => buildHornChair(M), env: 0 },
  bistroSet: { build: () => buildBistroSet(), env: 0.7 },
  oakBistro: { build: () => buildOakBistro(), env: 0.5 },
  diningSet: { build: () => buildDiningSet(), env: 0.45 },
  boothSofa: { build: () => buildBoothSofa(), env: 1 },
  pumpkinChair: { build: () => buildPumpkinChair(), env: 0.6 },
  barStools: { build: () => buildBarStools(), env: 0.5 },
  videoWall: { build: () => buildVideoWall(), env: 0.55 },
  arecaPalm: { build: () => buildArecaPalm(), env: 0.8 },
  braidedFicus: { build: () => buildBraidedFicus(), env: 0.8 },
  lushFicus: { build: () => buildLushFicus(), env: 0.8 },
  flowerVase: { build: () => buildFlowerVase(), env: 0.7 },
  yarrowBouquet: { build: () => buildYarrowBouquet(), env: 0.7 },
  wineGlass: { build: () => buildWineGlass(), env: 0.8 },
};
