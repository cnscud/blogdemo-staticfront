import { apiRequest } from './client';

export interface LoginPayload {
  username: string;
  password: string;
}

export interface SessionUser {
  username: string;
}

export function login(payload: LoginPayload) {
  return apiRequest<{ success: boolean; user?: SessionUser; message?: string }>('/api/admin/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function fetchCurrentSession() {
  return apiRequest<{ authenticated: boolean; user?: SessionUser }>('/api/admin/auth/me');
}

export function logout() {
  return apiRequest<{ success: boolean }>('/api/admin/auth/logout', {
    method: 'POST',
  });
}
