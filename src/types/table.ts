export const ITEM_CATEGORIES = [
  'SEATING',
  'COMPOUND_SEATING',
  'SEAT',
  'DECOR',
] as const;
export type ItemCategory = (typeof ITEM_CATEGORIES)[number];
export const BOOKABLE_CATEGORIES = ['SEATING', 'SEAT'] as const;
export type BookableCategory = (typeof BOOKABLE_CATEGORIES)[number];

export const ITEM_STATUSES = ['available', 'unavailable'] as const;
export type ItemStatus = (typeof ITEM_STATUSES)[number];
export type ItemShape = 'rect' | 'round';

export interface Item {
  id: string;
  type_key: string;
  category: ItemCategory;
  name: string;
  parent_id: string | null;
  pos_x: number;
  pos_z: number;
  elevation: number;
  rotation: number;
  width: number;
  depth: number;
  height: number;
  variant: string | null;
  color: string | null;
  props: Record<string, unknown> | null;
  chair_count: number | null;
  shape: ItemShape | null;
  status: ItemStatus;
  zone_id: string | null;
}

export interface Room {
  floor_width: number;
  floor_depth: number;
  floor_finish: string;
  wall_height: number;
  wall_thickness: number;
  wall_finish: string | null;
  walls_hidden: boolean;
}

export interface CatalogVariant {
  key: string;
  label: string;
  swatch?: string;
}

export interface ChildTemplate {
  type_key: string;
  count?: number;
  count_from?: 'chair_count';
  placement: 'line-front' | 'fixed-offset';
  offset?: { pos_x: number; pos_z: number };
}

export interface ItemTypeDef {
  type_key: string;
  label: string;
  category: ItemCategory;
  shape?: ItemShape;
  default_size: { width: number; depth: number; height: number };
  min_size: { width: number; depth: number; height: number };
  max_size: { width: number; depth: number; height: number };
  default_chairs?: number;
  min_chairs?: number;
  max_chairs?: number;
  wall_mounted?: boolean;
  variants?: CatalogVariant[];
  child_template?: ChildTemplate[];
  model_builder: string;
}

export interface Catalog {
  types: ItemTypeDef[];
  floor_finishes: string[];
  room_limits: {
    min_floor_width: number;
    max_floor_width: number;
    min_floor_depth: number;
    max_floor_depth: number;
    min_wall_height: number;
    max_wall_height: number;
    min_wall_thickness: number;
    max_wall_thickness: number;
  };
  default_room: Room;
  max_items: number;
}

export interface LayoutResponse {
  version: string;
  room: Room;
  items: Item[];
}
