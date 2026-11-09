import * as THREE from 'three';
import * as bistroSet from './models/library/bistroSet';
import * as oakBistro from './models/library/oakBistro';
import * as diningSet from './models/library/diningSet';
import * as oakTable from './models/library/oakTable';
import * as boothSofa from './models/library/boothSofa';
import * as curvedBooth from './models/library/curvedBooth';
import * as pumpkinChair from './models/library/pumpkinChair';
import * as barStool from './models/library/barStool';
import * as glassPartition from './models/library/glassPartition';
import * as slattedDivider from './models/library/slattedDivider';
import * as videoWall from './models/library/videoWallModel';
import * as openKitchen from './models/library/openKitchenModel';
import * as yarrowBouquet from './models/library/yarrowBouquetModel';
import * as flowerVase from './models/library/flowerVaseModel';
import * as arecaPalm from './models/library/arecaPalmModel';
import * as braidedFicus from './models/library/braidedFicusModel';
import * as lushFicus from './models/library/lushFicusModel';
import type { BuildSpec } from './models/library/spec';
import type { Item, ItemTypeDef } from '@/types/table';

export const COMPONENT_IDS = [
  'bistro-set-table',
  'bistro-set-chair',
  'oak-bistro-table',
  'oak-bistro-chair',
  'dining-set-table',
  'dining-set-chair',
  'oak-table',
  'booth-sofa',
  'curved-booth',
  'curved-booth-table',
  'pumpkin-chair',
  'bar-stool',
  'glass-partition',
  'slatted-divider',
  'video-wall',
  'open-kitchen',
  'yarrow-bouquet',
  'flower-vase',
  'areca-palm',
  'braided-ficus',
  'lush-ficus',
] as const;

export type ComponentId = (typeof COMPONENT_IDS)[number];

type ComponentBuilder = (spec: BuildSpec) => THREE.Group;

const COMPONENT_BUILDERS: Readonly<Record<ComponentId, ComponentBuilder>> = {
  'bistro-set-table': bistroSet.buildTable,
  'bistro-set-chair': bistroSet.buildChair,
  'oak-bistro-table': oakBistro.buildTable,
  'oak-bistro-chair': oakBistro.buildChair,
  'dining-set-table': diningSet.buildTable,
  'dining-set-chair': diningSet.buildChair,
  'oak-table': oakTable.build,
  'booth-sofa': boothSofa.build,
  'curved-booth': curvedBooth.build,
  'curved-booth-table': curvedBooth.buildTable,
  'pumpkin-chair': pumpkinChair.build,
  'bar-stool': barStool.build,
  'glass-partition': glassPartition.build,
  'slatted-divider': slattedDivider.build,
  'video-wall': videoWall.build,
  'open-kitchen': openKitchen.build,
  'yarrow-bouquet': yarrowBouquet.build,
  'flower-vase': flowerVase.build,
  'areca-palm': arecaPalm.build,
  'braided-ficus': braidedFicus.build,
  'lush-ficus': lushFicus.build,
};

export function isComponentId(value: unknown): value is ComponentId {
  return typeof value === 'string' && Object.hasOwn(COMPONENT_BUILDERS, value);
}

export function buildDetailedComponent(
  componentId: string | null | undefined,
  spec: BuildSpec,
): THREE.Group | null {
  if (!isComponentId(componentId)) return null;
  return COMPONENT_BUILDERS[componentId](spec);
}

export function catalogComponentId(
  typeKey: string,
  modelBuilder: string,
  variant: string | null,
): ComponentId | null {
  if (variant && isComponentId(variant)) return variant;
  if (typeKey === 'slatted-divider') return 'slatted-divider';
  if (isComponentId(modelBuilder)) return modelBuilder;

  const builderId: Readonly<Record<string, ComponentId>> = {
    bistroSet: 'bistro-set-table',
    oakBistro: 'oak-bistro-table',
    diningSet: 'dining-set-table',
    hornChairTable: 'dining-set-table',
    curvedBooth: 'curved-booth',
    boothSofa: 'booth-sofa',
    barSeat: 'bar-stool',
    pumpkinChair: 'pumpkin-chair',
    hornChair: 'dining-set-chair',
    partitions: 'glass-partition',
    tableForTwo: 'oak-table',
    tableForFour: 'oak-table',
    groupTable: 'oak-table',
    decorativeTable: 'oak-table',
    roundTable: 'bistro-set-table',
    videoWall: 'video-wall',
    openKitchen: 'open-kitchen',
    yarrowBouquet: 'yarrow-bouquet',
    flowerVase: 'flower-vase',
    arecaPalm: 'areca-palm',
    braidedFicus: 'braided-ficus',
    lushFicus: 'lush-ficus',
  };
  if (builderId[modelBuilder]) return builderId[modelBuilder];

  switch (typeKey) {
    case 'table-2':
    case 'table-4':
    case 'group-table':
      return 'oak-table';
    case 'round-table':
      return 'bistro-set-table';
    case 'bistro-set':
      return 'bistro-set-table';
    case 'oak-bistro':
      return 'oak-bistro-table';
    case 'dining-set':
    case 'horn-chair-table':
      return 'dining-set-table';
    case 'sofa':
    case 'booth-sofa':
      return 'booth-sofa';
    case 'bar-seat':
      return 'bar-stool';
    case 'pumpkin-chair':
      return 'pumpkin-chair';
    case 'horn-chair':
      return 'dining-set-chair';
    case 'partitions':
      return 'glass-partition';
    default:
      return null;
  }
}

export function itemComponentId(item: Item, definition: ItemTypeDef): ComponentId | null {
  const props = item.props;
  if (
    props &&
    typeof props === 'object' &&
    !Array.isArray(props) &&
    isComponentId((props as Record<string, unknown>).componentId)
  ) {
    return (props as Record<string, ComponentId>).componentId;
  }
  return catalogComponentId(item.typeKey, definition.modelBuilder, item.variant);
}
