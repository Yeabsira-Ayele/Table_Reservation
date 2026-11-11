import { api } from './api';

export function getSeatedGuestCounts(date: string): Promise<Record<string, number>> {
  const query = new URLSearchParams({ date });
  return api(`/reservations/seated-guests?${query}`);
}
