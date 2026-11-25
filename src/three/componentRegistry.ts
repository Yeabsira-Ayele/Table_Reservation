import type * as THREE from 'three';
import type { BuildSpec } from './models/library/spec';
import type { Catalog, Item, ItemTypeDef, LayoutDocument } from '@/types/table';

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
type ComponentLoader = () => Promise<ComponentBuilder>;

const COMPONENT_ID_SET: ReadonlySet<string> = new Set(COMPONENT_IDS);
const DETAILED_TABLE_IDS: ReadonlySet<ComponentId> = new Set([
  'bistro-set-table',
  'oak-bistro-table',
  'dining-set-table',
  'oak-table',
]);
const COMPONENT_LOADERS: Readonly<Record<ComponentId, ComponentLoader>> = {
  'bistro-set-table': async () => (await import('./models/library/bistroSet')).buildTable,
  'bistro-set-chair': async () => (await import('./models/library/bistroSet')).buildChair,
  'oak-bistro-table': async () => (await import('./models/library/oakBistro')).buildTable,
  'oak-bistro-chair': async () => (await import('./models/library/oakBistro')).buildChair,
  'dining-set-table': async () => (await import('./models/library/diningSet')).buildTable,
  'dining-set-chair': async () => (await import('./models/library/diningSet')).buildChair,
  'oak-table': async () => (await import('./models/library/oakTable')).build,
  'booth-sofa': async () => (await import('./models/library/boothSofa')).build,
  'curved-booth': async () => (await import('./models/library/curvedBooth')).build,
  'curved-booth-table': async () => (await import('./models/library/curvedBooth')).buildTable,
  'pumpkin-chair': async () => (await import('./models/library/pumpkinChair')).build,
  'bar-stool': async () => (await import('./models/library/barStool')).build,
  'glass-partition': async () => (await import('./models/library/glassPartition')).build,
  'slatted-divider': async () => (await import('./models/library/slattedDivider')).build,
  'video-wall': async () => (await import('./models/library/videoWallModel')).build,
  'open-kitchen': async () => (await import('./models/library/openKitchenModel')).build,
  'yarrow-bouquet': async () => (await import('./models/library/yarrowBouquetModel')).build,
  'flower-vase': async () => (await import('./models/library/flowerVaseModel')).build,
  'areca-palm': async () => (await import('./models/library/arecaPalmModel')).build,
  'braided-ficus': async () => (await import('./models/library/braidedFicusModel')).build,
  'lush-ficus': async () => (await import('./models/library/lushFicusModel')).build,
};
const componentBuilders = new Map<ComponentId, ComponentBuilder>();
const componentLoads = new Map<ComponentId, Promise<void>>();

async function loadComponent(id: ComponentId): Promise<void> {
  if (componentBuilders.has(id)) return;
  let pending = componentLoads.get(id);
  if (!pending) {
    pending = COMPONENT_LOADERS[id]()
      .then((builder) => {
        componentBuilders.set(id, builder);
      })
      .catch((cause: unknown) => {
        componentLoads.delete(id);
        throw cause;
      });
    componentLoads.set(id, pending);
  }
  await pending;
}

export async function preloadComponents(componentIds: Iterable<unknown>): Promise<void> {
  const required = new Set<ComponentId>();
  for (const componentId of componentIds) {
    if (isComponentId(componentId)) required.add(componentId);
  }
  await Promise.all([...required].map(loadComponent));
}

export async function preloadLayoutComponents(
  layout: Pick<LayoutDocument, 'items'>,
  catalog: Catalog,
): Promise<void> {
  const definitions = new Map(catalog.map((definition) => [definition.typeKey, definition]));
  const required: ComponentId[] = [];
  for (const item of layout.items) {
    const definition = definitions.get(item.typeKey);
    if (!definition) continue;
    const componentId = itemComponentId(item, definition);
    if (!componentId) continue;
    required.push(componentId);
    const chairCount = item.chairCount ?? definition.defaultChairs ?? 0;
    if (DETAILED_TABLE_IDS.has(componentId) && item.category === 'SEATING' && chairCount > 0) {
      required.push(
        componentId === 'bistro-set-table'
          ? 'bistro-set-chair'
          : componentId === 'oak-bistro-table'
            ? 'oak-bistro-chair'
            : 'dining-set-chair',
      );
    }
  }
  await preloadComponents(required);
}

export function isComponentId(value: unknown): value is ComponentId {
  return typeof value === 'string' && COMPONENT_ID_SET.has(value);
}

export function buildDetailedComponent(
  componentId: string | null | undefined,
  spec: BuildSpec,
): THREE.Group | null {
  if (!isComponentId(componentId)) return null;
  const builder = componentBuilders.get(componentId);
  if (!builder) throw new Error(`Detailed restaurant model "${componentId}" was not preloaded.`);
  return builder(spec);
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
