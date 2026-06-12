import { fetchCurrentSession, type SessionUser } from './api/auth';

export async function requireAdminSession() {
  const result = await fetchCurrentSession();
  if (!result.authenticated) {
    throw new Error('UNAUTHENTICATED');
  }
  return result.user ?? null;
}

export type { SessionUser };
