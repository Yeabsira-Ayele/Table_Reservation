import { randomUUID } from 'node:crypto';
import { ItemCategory, ItemStatus } from '@prisma/client';
import { BOOKABLE_CATEGORIES } from './bookable-categories.js';

export type ItemSize = { width: number; depth: number; height: number };
export type CatalogVariant = { key: string; label: string; swatch?: string; componentId?: string };
export type CatalogChildTemplate = {
  typeKey: string;
  count?: number;
  countFrom?: 'chairCount';
  placement: 'line-front' | 'fixed-offset';
  offset?: { posX: number; posZ: number };
};

export type ItemTypeDefinition = {
  typeKey: string;
  label: string;
  category: ItemCategory;
  shape?: 'rect' | 'round';
  defaultSize: ItemSize;
  minSize: ItemSize;
  maxSize: ItemSize;
  defaultChairs?: number;
  minChairs?: number;
  maxChairs?: number;
  wallMounted?: boolean;
  variants?: CatalogVariant[];
  childTemplate?: CatalogChildTemplate[];
  defaultProps?: Record<string, unknown>;
  modelBuilder: string;
  componentId?: string;
};

const seating = (
  typeKey: string,
  label: string,
  modelBuilder: string,
  defaultSize: ItemSize,
  minChairs: number,
  maxChairs: number,
  options: Partial<Pick<ItemTypeDefinition, 'shape' | 'variants' | 'componentId' | 'maxSize'>> = {},
): ItemTypeDefinition => ({
  typeKey,
  label,
  category: ItemCategory.SEATING,
  defaultSize,
  minSize: { width: 0.5, depth: 0.5, height: 0.35 },
  maxSize: options.maxSize ?? { width: 5, depth: 5, height: 2 },
  defaultChairs: minChairs,
  minChairs,
  maxChairs,
  modelBuilder,
  ...options,
});

const decor = (
  typeKey: string,
  label: string,
  modelBuilder: string,
  defaultSize: ItemSize,
  options: Pick<ItemTypeDefinition, 'shape' | 'wallMounted' | 'variants' | 'childTemplate' | 'componentId' | 'defaultProps'> = {},
): ItemTypeDefinition => ({
  typeKey,
  label,
  category: ItemCategory.DECOR,
  defaultSize,
  minSize: { width: 0.1, depth: 0.05, height: 0.1 },
  maxSize: { width: 20, depth: 10, height: 10 },
  modelBuilder,
  ...options,
});

export const ITEM_CATALOG: readonly ItemTypeDefinition[] = [
  seating('table-2', 'Table for 2', 'tableForTwo', { width: 1.35, depth: 1.35, height: 1.40625 }, 1, 2, { shape: 'rect', componentId: 'oak-table' }),
  seating('table-4', 'Table for 4', 'tableForFour', { width: 2.25, depth: 1.35, height: 1.40625 }, 2, 4, { shape: 'rect', componentId: 'oak-table' }),
  seating('group-table', 'Group table', 'groupTable', { width: 2.7, depth: 1.8, height: 1.40625 }, 4, 10, { shape: 'rect', componentId: 'oak-table' }),
  seating('round-table', 'Round table', 'roundTable', { width: 2.1, depth: 2.1, height: 1.40625 }, 2, 8, { shape: 'round', componentId: 'bistro-set-table' }),
  seating('bistro-set', 'Bistro set', 'bistroSet', { width: 1.8, depth: 1.8, height: 1.40625 }, 1, 2, { shape: 'round', componentId: 'bistro-set-table' }),
  seating('oak-bistro', 'Oak bistro', 'oakBistro', { width: 1.8, depth: 1.8, height: 1.40625 }, 1, 2, { shape: 'round', componentId: 'oak-bistro-table', variants: [{ key: 'oak', label: 'Oak', swatch: '#9a6b3f' }] }),
  seating('dining-set', 'Dining set', 'diningSet', { width: 2.7, depth: 1.5, height: 1.40625 }, 4, 6, { shape: 'rect', componentId: 'dining-set-table' }),
  seating('horn-chair-table', 'Horn-chair table', 'hornChairTable', { width: 2.25, depth: 1.35, height: 1.40625 }, 2, 4, { shape: 'rect', componentId: 'dining-set-table' }),
  seating('sofa', 'Sofa', 'sofa', { width: 4, depth: 1.8, height: 1.7 }, 1, 4, { componentId: 'booth-sofa' }),
  seating('booth-sofa', 'Booth sofa', 'boothSofa', { width: 4.4, depth: 2, height: 2.2 }, 2, 4, { componentId: 'booth-sofa', maxSize: { width: 5, depth: 5, height: 2.5 } }),
  seating('curved-booth', 'Curved booth', 'curvedBooth', { width: 5.88, depth: 1.46, height: 2.35 }, 1, 4, { shape: 'round', componentId: 'curved-booth', maxSize: { width: 6, depth: 5, height: 3 } }),
  decor('decorative-table', 'Rectangular decorative table', 'decorativeTable', { width: 2.25, depth: 1.35, height: 1.40625 }, { shape: 'rect', componentId: 'oak-table' }),
  {
    typeKey: 'bar',
    label: 'Bar',
    category: ItemCategory.COMPOUND_SEATING,
    shape: 'rect',
    defaultSize: { width: 4.5, depth: 1.2, height: 1.575 },
    minSize: { width: 1, depth: 0.4, height: 0.7 },
    maxSize: { width: 12, depth: 3, height: 2.2 },
    defaultChairs: 4,
    minChairs: 1,
    maxChairs: 12,
    modelBuilder: 'bar',
    variants: [{ key: 'walnut', label: 'Walnut', swatch: '#5e3828' }],
    childTemplate: [{ typeKey: 'bar-seat', countFrom: 'chairCount', placement: 'line-front' }],
  },
  {
    typeKey: 'open-kitchen',
    label: 'Open kitchen',
    category: ItemCategory.COMPOUND_SEATING,
    shape: 'rect',
    defaultSize: { width: 8.55, depth: 5.21, height: 3.6 },
    minSize: { width: 5.13, depth: 3.13, height: 2.16 },
    maxSize: { width: 12.83, depth: 7.82, height: 5.4 },
    defaultChairs: 3,
    minChairs: 1,
    maxChairs: 10,
    modelBuilder: 'openKitchen',
    componentId: 'open-kitchen',
  },
  decor('kitchen', 'Kitchen', 'kitchen', { width: 4, depth: 3, height: 2.8 }, {
    childTemplate: [{ typeKey: 'kitchen-door', count: 1, placement: 'fixed-offset', offset: { posX: 0, posZ: 1.55 } }],
  }),
  decor('toilet', 'Toilet', 'toilet', { width: 2, depth: 2, height: 2.5 }),
  decor('entrance', 'Entrance', 'entrance', { width: 2, depth: 0.4, height: 2.5 }, { wallMounted: true }),
  decor('feature-wall', 'Feature wall', 'featureWall', { width: 5, depth: 0.2, height: 3 }, { wallMounted: true }),
  decor('video-wall', 'Video wall', 'videoWall', { width: 2.52, depth: 0.58, height: 2.24 }, { wallMounted: true, componentId: 'video-wall' }),
  decor('plants', 'Plants', 'plants', { width: 2.34, depth: 2.34, height: 3.25 }),
  decor('waiter', 'Waitress', 'waiter', { width: 0.5, depth: 0.5, height: 1.7 }, {
    defaultProps: { behavior: 'stand', speed: 0.9, wanderRadius: 3, route: [] },
  }),
  decor('yarrow-bouquet', 'Yarrow bouquet', 'yarrowBouquet', { width: 1.911, depth: 1.963, height: 1.911 }, { componentId: 'yarrow-bouquet' }),
  decor('flower-vase', 'Flower vase', 'flowerVase', { width: 2.028, depth: 1.95, height: 1.976 }, { componentId: 'flower-vase' }),
  decor('areca-palm', 'Areca palm', 'arecaPalm', { width: 2.47, depth: 2.041, height: 2.262 }, { componentId: 'areca-palm' }),
  decor('braided-ficus', 'Braided ficus', 'braidedFicus', { width: 2.275, depth: 2.002, height: 2.548 }, { componentId: 'braided-ficus' }),
  decor('lush-ficus', 'Lush ficus', 'lushFicus', { width: 2.145, depth: 2.106, height: 2.496 }, { componentId: 'lush-ficus' }),
  decor('partitions', 'Partitions', 'partitions', { width: 2, depth: 0.15, height: 1.8 }),
  decor('pumpkin-chair', 'Pumpkin chair', 'pumpkinChair', { width: 2.25, depth: 2.25, height: 2.5 }, { componentId: 'pumpkin-chair' }),
  decor('horn-chair', 'Horn chair', 'hornChair', { width: 7, depth: 7, height: 5 }, { componentId: 'dining-set-chair' }),
  {
    typeKey: 'bar-seat',
    label: 'Bar seat',
    category: ItemCategory.SEAT,
    defaultSize: { width: 1.125, depth: 1.125, height: 1.875 },
    minSize: { width: 0.25, depth: 0.25, height: 0.4 },
    maxSize: { width: 1.25, depth: 1.25, height: 1.875 },
    modelBuilder: 'barSeat',
    componentId: 'bar-stool',
  },
  decor('kitchen-door', 'Kitchen door', 'kitchenDoor', { width: 0.8, depth: 0.08, height: 1.9 }, { wallMounted: true }),
];

export const ITEM_CATALOG_BY_KEY: ReadonlyMap<string, ItemTypeDefinition> = new Map(
  ITEM_CATALOG.map((entry) => [entry.typeKey, entry]),
);

export function getCatalogItem(typeKey: string) {
  return ITEM_CATALOG_BY_KEY.get(typeKey);
}

const SOFA_TYPE_KEYS = new Set(['sofa', 'booth-sofa', 'curved-booth']);

export function bookingCapacity(typeKey: string, chairCount: number | null): number {
  if (SOFA_TYPE_KEYS.has(typeKey)) return 4;
  return chairCount ?? 1;
}

export type CatalogItemInstance = {
  id: string;
  typeKey: string;
  category: ItemCategory;
  name: string;
  parentId: string | null;
  posX: number;
  posZ: number;
  elevation: number;
  rotation: number;
  width: number;
  depth: number;
  height: number;
  variant?: string | null;
  color?: string | null;
  props?: unknown;
  chairCount?: number | null;
  shape?: string | null;
  status?: ItemStatus;
};

export function generateCatalogChildren(
  parent: CatalogItemInstance,
  createId: () => string = randomUUID,
): CatalogItemInstance[] {
  const definition = getCatalogItem(parent.typeKey);
  if (!definition?.childTemplate?.length) return [];

  return definition.childTemplate.flatMap((template) => {
    const childDefinition = getCatalogItem(template.typeKey);
    if (!childDefinition) throw new Error(`Unknown child catalog type: ${template.typeKey}`);
    const count =
      template.countFrom === 'chairCount'
        ? parent.chairCount ?? definition.defaultChairs ?? 0
        : template.count ?? 0;
    return Array.from({ length: count }, (_, index) => {
      const linePosition =
        template.placement === 'line-front'
          ? {
              posX:
                (-parent.width / 2 + (parent.width * (index + 0.5)) / count) *
                1.5,
              posZ: parent.depth / 2 + childDefinition.defaultSize.depth / 2,
            }
          : template.offset ?? { posX: 0, posZ: 0 };
      return {
        id: createId(),
        typeKey: childDefinition.typeKey,
        category: childDefinition.category,
        name: `${parent.name} ${childDefinition.label} ${index + 1}`,
        parentId: parent.id,
        ...linePosition,
        elevation: 0,
        rotation: 0,
        ...childDefinition.defaultSize,
        ...(BOOKABLE_CATEGORIES.includes(
          childDefinition.category as (typeof BOOKABLE_CATEGORIES)[number],
        )
          ? { status: ItemStatus.AVAILABLE }
          : {}),
      };
    });
  });
}
