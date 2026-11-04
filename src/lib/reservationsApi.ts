import { api } from './api';
import type { AdminBooking, ReservationStatus } from '@/types/admin';

export interface CreateBookingRequest {
  first_name: string;
  last_name: string;
  phone_number: string;
  email?: string;
  item_ids: string[];
  party_size: number;
  mode: 'SOLO' | 'GROUP';
  reservation_date: string;
  start_time: string;
  end_time: string;
  special_requests?: string;
}

export type CreatedBooking = Omit<AdminBooking, 'items' | 'confirmationCode'> & {
  items: Array<{ item: { id: string; name: string; chairCount: number | null } }>;
  confirmationCode?: string;
};

export function createBooking(body: CreateBookingRequest): Promise<CreatedBooking> {
  return api('/reservations', { method: 'POST', body: JSON.stringify(body) });
}

export function getAdminBookings(filters: {
  date?: string;
  status?: ReservationStatus;
  skip: number;
  take: number;
}): Promise<AdminBooking[]> {
  const query = new URLSearchParams({ skip: String(filters.skip), take: String(filters.take) });
  if (filters.date) query.set('date', filters.date);
  if (filters.status) query.set('status', filters.status);
  return api(`/admin/reservations?${query}`);
}

export function updateBookingStatus(id: string, status: ReservationStatus): Promise<unknown> {
  return api(`/admin/reservations/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}
