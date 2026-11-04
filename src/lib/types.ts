export type TableStatus = 'available' | 'reserved' | 'occupied' | 'too_small';
export type MarkerState = TableStatus | 'selected';
export type ViewMode = '3d' | 'plan';

interface TableBase {
  id: number;
  type: string;
  cap: number;
  x: number;
  z: number;
  loc: string;
  /** 'sides' (default): chairs on the two long sides. 'bar': counter against a wall/window, chairs side by side facing it. */
  layout?: 'sides' | 'bar';
  /** Turn the whole table + chairs, in degrees. 0 (default) = chairs north/south, 90 = chairs east/west, 180/270 = flipped. */
  rot?: number;
  variant?: string | null;
  color?: string | null;
  height?: number;
}

export interface RoundTable extends TableBase {
  shape: 'round';
  r: number;
}

export interface RectTable extends TableBase {
  shape: 'rect';
  w: number;
  d: number;
}

export type TableDef = RoundTable | RectTable;

/** Reservation lookup keyed by `${date}${time}${tableId}` */
export type Reservations = Record<string, true>;

/** Seat position relative to the table centre: [x, z, rotationY] */
export type Seat = [x: number, z: number, rot: number];