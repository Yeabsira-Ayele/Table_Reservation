import type { Reservation } from "@/types/reservation";

// Shape returned by GET /admin/reservations (Prisma rows with customer and table).
export interface ApiReservation {
  reservation_id: number;
  reservation_date: string; // "2026-10-16T00:00:00.000Z"
  start_time: string; // "1970-01-01T18:00:00.000Z"
  end_time: string; // "1970-01-01T19:00:00.000Z"
  special_requests: string | null;
  customer: { first_name: string; last_name: string; phone_number: string };
  table: { table_id: number; name: string };
}

export const toReservation = (r: ApiReservation): Reservation => ({
  id: r.reservation_id,
  first_name: r.customer.first_name,
  last_name: r.customer.last_name,
  phone_number: r.customer.phone_number,
  table_id: r.table.table_id,
  table_name: r.table.name,
  reservation_date: r.reservation_date.slice(0, 10),
  start_time: r.start_time.slice(11, 16),
  end_time: r.end_time.slice(11, 16),
  special_requests: r.special_requests ?? "",
});
