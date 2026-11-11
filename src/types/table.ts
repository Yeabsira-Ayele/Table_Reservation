export const ITEM_CATEGORIES = [
  'SEATING',
  'COMPOUND_SEATING',
  'SEAT',
  'DECOR',
] as const;
export type ItemCategory = (typeof ITEM_CATEGORIES)[number];
export const BOOKABLE_CATEGORIES = ['SEATING', 'SEAT'] as const;
export type BookableCategory = (typeof BOOKABLE_CATEGORIES)[number];

export type ItemStatus = 'AVAILABLE' | 'UNAVAILABLE';
export type ItemShape = 'rect' | 'round';
export type WaiterBehavior = 'stand' | 'wander' | 'patrol';

export interface WaiterRoutePoint {
  x: number;
  z: number;
  pause: number;
}

export interface WaiterProps {
  behavior: WaiterBehavior;
  speed: number;
  wanderRadius: number;
  route: WaiterRoutePoint[];
}

export interface Item {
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
  variant: string | null;
  color: string | null;
  props: unknown | null;
  chairCount: number | null;
  shape: string | null;
  status?: ItemStatus | null;
  zoneId: string | null;
  retiredAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminItem extends Item {
  children: AdminItem[];
  _count?: { bookingItems: number };
}

export interface Room {
  id: string;
  floorWidth: number;
  floorDepth: number;
  floorFinish: string;
  wallHeight: number;
  wallThickness: number;
  wallFinish: string | null;
  wallsHidden: boolean;
  updatedAt: string;
}

export interface CatalogVariant {
  key: string;
  label: string;
  swatch?: string;
  componentId?: string;
}

export interface ChildTemplate {
  typeKey: string;
  count?: number;
  countFrom?: 'chairCount';
  placement: 'line-front' | 'fixed-offset';
  offset?: { posX: number; posZ: number };
}

export interface ItemTypeDef {
  typeKey: string;
  label: string;
  category: ItemCategory;
  shape?: ItemShape;
  defaultSize: { width: number; depth: number; height: number };
  minSize: { width: number; depth: number; height: number };
  maxSize: { width: number; depth: number; height: number };
  defaultChairs?: number;
  minChairs?: number;
  maxChairs?: number;
  wallMounted?: boolean;
  variants?: CatalogVariant[];
  childTemplate?: ChildTemplate[];
  defaultProps?: Record<string, unknown>;
  modelBuilder: string;
  componentId?: string;
}

export type Catalog = ItemTypeDef[];

export interface LayoutDocument {
  room: Room | null;
  items: Item[];
}
