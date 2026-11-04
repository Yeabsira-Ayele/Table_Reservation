import { api } from './api';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role?: string;
}

export function getCurrentUser(): Promise<AuthUser> {
  return api('/auth/me');
}

export function signOut(): Promise<{ success: boolean }> {
  return api('/auth/sign-out', { method: 'POST' });
}
