// Shapes mirror what the backend API returns.
export type TableStatus = "available" | "unavailable";

// Per-table state computed by the server (GET /tables/availability).
export type ApiTableState = "available" | "reserved" | "occupied" | "too_small" | "unavailable";

// Matches enum TableCategory in schema.prisma.
export const TABLE_CATEGORIES = ["for_2", "for_4", "group"] as const;
export const CATEGORY_LABEL: Record<TableCategory, string> = {
  for_2: "Table for 2",
  for_4: "Table for 4",
  group: "Family | Group",
};
export type TableCategory = (typeof TABLE_CATEGORIES)[number];

export interface Table {
  table_id: number;
  name: string;
  category?: string;
  shape?: "rect" | "round";
  // Prisma Decimal columns arrive as strings, plain Float columns as numbers.
  width?: number | string | null;
  depth?: number | string | null;
  radius?: number | string | null;
  pos_x?: number | string | null;
  pos_z?: number | string | null;
  rotation?: number | null;
  zone?: { zone_id: number; name: string; area_type: string } | null;
  seating_capacity: number;
  min_capacity?: number;
  status: TableStatus;
}

// Response item of GET /tables/availability (public).
export interface TableAvailability extends Table {
  available: boolean;
  state?: ApiTableState;
  booked_ranges: { start: string; end: string }[]; // time ranges already booked that day, "HH:mm"
}
