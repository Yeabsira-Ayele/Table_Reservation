import { api } from './api';

export type StaffRole = 'owner' | 'admin' | 'staff' | 'cashier' | 'waiter';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role?: StaffRole | string;
}

export function homePathForRole(role?: string | null): string {
  if (role === 'waiter') return '/waiter/new';
  if (role === 'cashier') return '/cashier';
  return '/admin';
}

export function getCurrentUser(): Promise<AuthUser> {
  return api('/auth/me');
}

export function signOut(): Promise<{ success: boolean }> {
  return api('/auth/sign-out', { method: 'POST' });
}
