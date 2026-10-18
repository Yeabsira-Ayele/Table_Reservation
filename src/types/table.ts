// Shapes mirror what the backend API returns.
export type TableStatus = "available" | "unavailable";

export interface Table {
  table_id: number;
  name: string;
  seating_capacity: number;
  status: TableStatus;
}

// Response item of GET /tables/availability (public).
export interface TableAvailability extends Table {
  available: boolean;
  booked_ranges: { start: string; end: string }[]; // time ranges already booked that day, "HH:mm"
}
