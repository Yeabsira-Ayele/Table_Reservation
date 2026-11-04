import { randomUUID } from 'node:crypto';
import { ItemCategory, ItemStatus } from '@prisma/client';
import { BOOKABLE_CATEGORIES } from './bookable-categories.js';

export type ItemSize = { width: number; depth: number; height: number };
export type CatalogVariant = { key: string; label: string; swatch?: string };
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
  modelBuilder: string;
};

const seating = (
  typeKey: string,
  label: string,
  modelBuilder: string,
  defaultSize: ItemSize,
  minChairs: number,
  maxChairs: number,
  options: Pick<ItemTypeDefinition, 'shape' | 'variants'> = {},
): ItemTypeDefinition => ({
  typeKey,
  label,
  category: ItemCategory.SEATING,
  defaultSize,
  minSize: { width: 0.5, depth: 0.5, height: 0.35 },
  maxSize: { width: 5, depth: 5, height: 2 },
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
  options: Pick<ItemTypeDefinition, 'shape' | 'wallMounted' | 'variants' | 'childTemplate'> = {},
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
  seating('table-2', 'Table for 2', 'tableForTwo', { width: 0.9, depth: 0.9, height: 0.75 }, 1, 2, { shape: 'rect' }),
  seating('table-4', 'Table for 4', 'tableForFour', { width: 1.5, depth: 0.9, height: 0.75 }, 2, 4, { shape: 'rect' }),
  seating('group-table', 'Group table', 'groupTable', { width: 1.8, depth: 1.2, height: 0.75 }, 4, 10, { shape: 'rect' }),
  seating('round-table', 'Round table', 'roundTable', { width: 1.4, depth: 1.4, height: 0.75 }, 2, 8, { shape: 'round' }),
  seating('bistro-set', 'Bistro set', 'bistroSet', { width: 1.2, depth: 1.2, height: 0.75 }, 1, 2, { shape: 'round' }),
  seating('oak-bistro', 'Oak bistro', 'oakBistro', { width: 1.2, depth: 1.2, height: 0.75 }, 1, 2, { shape: 'round', variants: [{ key: 'oak', label: 'Oak', swatch: '#9a6b3f' }] }),
  seating('dining-set', 'Dining set', 'diningSet', { width: 1.8, depth: 1, height: 0.75 }, 4, 6, { shape: 'rect' }),
  seating('horn-chair-table', 'Horn-chair table', 'hornChairTable', { width: 1.5, depth: 0.9, height: 0.75 }, 2, 4, { shape: 'rect' }),
  seating('sofa', 'Sofa', 'sofa', { width: 2, depth: 0.9, height: 0.85 }, 1, 3),
  seating('booth-sofa', 'Booth sofa', 'boothSofa', { width: 2.2, depth: 1, height: 1.1 }, 2, 6),
  {
    typeKey: 'bar',
    label: 'Bar',
    category: ItemCategory.COMPOUND_SEATING,
    shape: 'rect',
    defaultSize: { width: 3, depth: 0.8, height: 1.05 },
    minSize: { width: 1, depth: 0.4, height: 0.7 },
    maxSize: { width: 12, depth: 3, height: 2 },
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
    defaultSize: { width: 4, depth: 1.5, height: 1.1 },
    minSize: { width: 1.5, depth: 0.6, height: 0.7 },
    maxSize: { width: 15, depth: 5, height: 3 },
    defaultChairs: 3,
    minChairs: 1,
    maxChairs: 10,
    modelBuilder: 'openKitchen',
    childTemplate: [{ typeKey: 'bar-seat', countFrom: 'chairCount', placement: 'line-front' }],
  },
  decor('kitchen', 'Kitchen', 'kitchen', { width: 4, depth: 3, height: 2.8 }, {
    childTemplate: [{ typeKey: 'kitchen-door', count: 1, placement: 'fixed-offset', offset: { posX: 0, posZ: 1.55 } }],
  }),
  decor('toilet', 'Toilet', 'toilet', { width: 2, depth: 2, height: 2.5 }),
  decor('entrance', 'Entrance', 'entrance', { width: 2, depth: 0.4, height: 2.5 }, { wallMounted: true }),
  decor('feature-wall', 'Feature wall', 'featureWall', { width: 5, depth: 0.2, height: 3 }, { wallMounted: true }),
  decor('video-wall', 'Video wall', 'videoWall', { width: 3, depth: 0.15, height: 2 }, { wallMounted: true }),
  decor('plants', 'Plants', 'plants', { width: 0.8, depth: 0.8, height: 1.5 }),
  decor('partitions', 'Partitions', 'partitions', { width: 2, depth: 0.15, height: 1.8 }),
  decor('pumpkin-chair', 'Pumpkin chair', 'pumpkinChair', { width: 0.9, depth: 0.9, height: 1 }),
  decor('horn-chair', 'Horn chair', 'hornChair', { width: 0.8, depth: 0.8, height: 1 }),
  {
    typeKey: 'bar-seat',
    label: 'Bar seat',
    category: ItemCategory.SEAT,
    defaultSize: { width: 0.45, depth: 0.45, height: 0.75 },
    minSize: { width: 0.25, depth: 0.25, height: 0.4 },
    maxSize: { width: 1, depth: 1, height: 1.5 },
    modelBuilder: 'barSeat',
  },
  decor('kitchen-door', 'Kitchen door', 'kitchenDoor', { width: 0.8, depth: 0.08, height: 1.9 }, { wallMounted: true }),
];

export const ITEM_CATALOG_BY_KEY: ReadonlyMap<string, ItemTypeDefinition> = new Map(
  ITEM_CATALOG.map((entry) => [entry.typeKey, entry]),
);

export function getCatalogItem(typeKey: string) {
  return ITEM_CATALOG_BY_KEY.get(typeKey);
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
              posX: -parent.width / 2 + (parent.width * (index + 0.5)) / count,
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
