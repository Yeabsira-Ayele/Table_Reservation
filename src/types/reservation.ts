// UI shape. Built from the API response in lib/adapters.ts.
export interface Reservation {
  id: number;
  first_name: string;
  last_name: string;
  phone_number: string;
  table_id: number;
  table_name: string;
  reservation_date: string; // YYYY-MM-DD
  start_time: string; // HH:mm (24h)
  end_time: string; // HH:mm (24h)
  special_requests: string;
}
