import { api } from './api';

export interface AdminCustomer {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: { bookings: number };
}

export function getCustomers(): Promise<AdminCustomer[]> {
  return api('/admin/customers');
}
