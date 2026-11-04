/** Compatibility types for the table-oriented screens being replaced by the unified item API. */
export type TableCategory = 'for_2' | 'for_4' | 'group';
export type TableState = 'available' | 'reserved' | 'occupied' | 'too_small' | 'unavailable';

export interface Table {
  table_id: number;
  name: string;
  category: TableCategory | string;
  seating_capacity: number;
  shape: 'rect' | 'round';
  width?: number | null;
  depth?: number | null;
  radius?: number | null;
  pos_x?: number | string | null;
  pos_z?: number | string | null;
  rotation?: number | string | null;
  status: 'available' | 'unavailable';
  zone?: { name: string } | null;
}

export interface TableAvailability extends Table {
  available: boolean;
  state: TableState;
  min_capacity?: number;
  booked_ranges: { start: string; end: string }[];
}

export const CATEGORY_LABEL: Record<TableCategory, string> = {
  for_2: 'Table for 2',
  for_4: 'Table for 4',
  group: 'Group table',
};
