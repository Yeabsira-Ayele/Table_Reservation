import { api } from './api';
import type { AdminItem, Item, ItemStatus } from '@/types/table';

export function getAdminItems(): Promise<AdminItem[]> {
  return api('/admin/items');
}

export function setItemAvailability(id: string, status: ItemStatus): Promise<Item> {
  return api(`/admin/items/${id}/availability`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}
