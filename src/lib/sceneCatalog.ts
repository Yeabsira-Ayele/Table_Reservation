import type { ModelKind, PartId } from '@/types/scene';

/** Everything the admin UI needs to know about a model, without importing three.js. */
export type CatalogCategory = 'seating' | 'tables' | 'screens' | 'plants' | 'decor';

export interface CatalogEntry {
  kind: ModelKind;
  label: string;
  category: CatalogCategory;
  /** Rough footprint in metres at scale 1. Only used to space out new copies. */
  size: [w: number, d: number];
  note?: string;
}

export const CATEGORY_LABEL: Record<CatalogCategory, string> = {
  seating: 'Chairs & sofas',
  tables: 'Table sets',
  screens: 'TVs & screens',
  plants: 'Plants',
  decor: 'Flowers & décor',
};

export const CATALOG: CatalogEntry[] = [
  { kind: 'hornChair', label: 'Horn chair (current style)', category: 'seating', size: [0.6, 0.6] },
  { kind: 'boothSofa', label: 'Booth sofa', category: 'seating', size: [1.4, 0.7] },
  { kind: 'pumpkinChair', label: 'Pumpkin armchair + ottoman', category: 'seating', size: [1.6, 1.8] },
  { kind: 'barStools', label: 'Bar stools (pair)', category: 'seating', size: [1.5, 1.2] },
  { kind: 'bistroSet', label: 'Bistro set (ebony)', category: 'tables', size: [2.0, 0.8] },
  { kind: 'oakBistro', label: 'Bistro set (oak)', category: 'tables', size: [1.9, 0.8] },
  { kind: 'diningSet', label: 'Dining set (walnut + marble)', category: 'tables', size: [2.0, 0.9] },
  { kind: 'videoWall', label: 'Video wall (2×2 TVs)', category: 'screens', size: [2.5, 0.6], note: 'Wall mounted: the back of the screens sits at its origin.' },
  { kind: 'arecaPalm', label: 'Areca palm', category: 'plants', size: [0.6, 0.6] },
  { kind: 'braidedFicus', label: 'Braided ficus', category: 'plants', size: [0.6, 0.6] },
  { kind: 'lushFicus', label: 'Lush ficus', category: 'plants', size: [0.7, 0.7] },
  { kind: 'flowerVase', label: 'Flower vase', category: 'decor', size: [0.3, 0.3] },
  { kind: 'yarrowBouquet', label: 'Yarrow bouquet', category: 'decor', size: [0.3, 0.3] },
  { kind: 'wineGlass', label: 'Wine glass', category: 'decor', size: [0.1, 0.1] },
];

export const PART_LABEL: Record<PartId, string> = {
  walls: 'Walls',
  entrance: 'Entrance (door and sign)',
  kitchen: 'Kitchen',
  toilet: 'Toilet',
  bar: 'Bar counter (espresso machine, shelves, bakery case)',
  featureWall: 'Feature wall',
};

export const CATALOG_BY_KIND = Object.fromEntries(CATALOG.map((c) => [c.kind, c])) as Record<ModelKind, CatalogEntry>;
