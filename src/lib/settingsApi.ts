import { api } from './api';

export interface AdminSettings {
  maxItemsPerGroup: number;
  maxGuestsPerGroup: number;
  bookingProtectionEnabled: boolean;
}

export function getSettings(): Promise<AdminSettings> {
  return api('/admin/settings');
}

export function updateSettings(value: AdminSettings): Promise<AdminSettings> {
  return api('/admin/settings', { method: 'PUT', body: JSON.stringify(value) });
}
