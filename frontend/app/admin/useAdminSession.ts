"use client";

import { useEffect, useState } from 'react';
import { fetchCurrentSession, type SessionUser } from '../../lib/api/auth';

export function useAdminSession() {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(null);

  useEffect(() => {
    let active = true;

    fetchCurrentSession()
      .then((result) => {
        if (!active) {
          return;
        }
        if (!result.authenticated) {
          window.location.href = '/admin/login';
          return;
        }
        setUser(result.user ?? null);
        setReady(true);
      })
      .catch(() => {
        if (!active) {
          return;
        }
        window.location.href = '/admin/login';
      });

    return () => {
      active = false;
    };
  }, []);

  return { ready, user };
}
