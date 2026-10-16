// Static placeholder data for the UI. Replace with API calls when wiring up the backend.
import type { Reservation } from "@/types/reservation";
import type { Table } from "@/types/table";
import type { DashboardStats } from "@/types/admin";

export const TODAY = "2026-10-15";
export const DEFAULT_DATE = "2026-10-16";

export const MOCK_TABLES: Table[] = [
  { table_id: 1, name: "Table 1", seating_capacity: 2, status: "available" },
  { table_id: 2, name: "Table 2", seating_capacity: 2, status: "available" },
  { table_id: 3, name: "Table 3", seating_capacity: 4, status: "available" },
  { table_id: 4, name: "Table 4", seating_capacity: 4, status: "available" },
  { table_id: 5, name: "Table 5", seating_capacity: 6, status: "available" },
  { table_id: 6, name: "Table 6", seating_capacity: 8, status: "unavailable" },
];

const r = (
  id: number, first_name: string, last_name: string, phone_number: string, table_id: number,
  reservation_date: string, reservation_time: string, end_time: string, special_requests = "",
): Reservation => ({ id, first_name, last_name, phone_number, table_id, reservation_date, reservation_time, end_time, special_requests });

export const MOCK_RESERVATIONS: Reservation[] = [
  r(1, "Sara", "Bekele", "+251911000111", 3, "2026-10-15", "18:00", "21:00", "Window seat"),
  r(2, "Daniel", "Tesfaye", "+251922000222", 5, "2026-10-15", "20:00", "22:00"),
  r(3, "Liya", "Mulugeta", "+251977000777", 4, "2026-10-15", "12:30", "14:00", "Vegetarian menu"),
  r(4, "Meron", "Alemu", "+251933000333", 1, "2026-10-16", "14:00", "16:30", "Birthday"),
  r(5, "Samuel", "Haile", "+251944000444", 3, "2026-10-16", "18:00", "21:00"),
  r(6, "Hanna", "Girma", "+251955000555", 5, "2026-10-16", "20:00", "22:00", "High chair needed"),
  r(7, "Yonas", "Kebede", "+251966000666", 2, "2026-10-17", "19:00", "21:30", "Anniversary dinner"),
];

export const tableName = (id: number) => MOCK_TABLES.find((t) => t.table_id === id)?.name ?? `Table ${id}`;

export const MOCK_STATS: DashboardStats = {
  today: MOCK_RESERVATIONS.filter((x) => x.reservation_date === TODAY).length,
  upcoming: MOCK_RESERVATIONS.filter((x) => x.reservation_date > TODAY).length,
  tablesAvailable: MOCK_TABLES.filter((t) => t.status === "available").length,
  tablesTotal: MOCK_TABLES.length,
  customers: new Set(MOCK_RESERVATIONS.map((x) => x.phone_number)).size,
};
