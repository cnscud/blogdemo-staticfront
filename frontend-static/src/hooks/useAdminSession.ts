import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchCurrentSession, type SessionUser } from '../lib/api/auth';

export function useAdminSession() {
  const navigate = useNavigate();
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
          navigate('/admin/login', { replace: true });
          return;
        }
        setUser(result.user ?? null);
        setReady(true);
      })
      .catch(() => {
        if (!active) {
          return;
        }
        navigate('/admin/login', { replace: true });
      });

    return () => {
      active = false;
    };
  }, [navigate]);

  return { ready, user };
}
