import { useEffect, useState } from 'react';
import { isSupabaseConfigured } from '../lib/supabase.js';
import { getCurrentSession, isAdminUser, subscribeToAuth } from '../services/adminAuth.js';

export default function useAdminAccess() {
  const [access, setAccess] = useState({ status: 'loading', user: null, error: '' });

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setAccess({ status: 'error', user: null, error: 'Completa las variables de Supabase y reinicia el servidor.' });
      return undefined;
    }
    let active = true;
    let revision = 0;

    async function resolveSession(session) {
      const currentRevision = ++revision;
      if (!session?.user) {
        if (active) setAccess({ status: 'signed-out', user: null, error: '' });
        return;
      }
      if (active) setAccess({ status: 'loading', user: session.user, error: '' });
      try {
        const allowed = await isAdminUser(session.user.id);
        if (active && revision === currentRevision) {
          setAccess({ status: allowed ? 'authorized' : 'forbidden', user: session.user, error: '' });
        }
      } catch (error) {
        if (active && revision === currentRevision) setAccess({ status: 'error', user: session.user, error: error.message });
      }
    }

    getCurrentSession().then(resolveSession).catch((error) => {
      if (active) setAccess({ status: 'error', user: null, error: error.message });
    });
    const unsubscribe = subscribeToAuth((_event, session) => {
      // Run Supabase queries after the auth callback returns to avoid locking auth state changes.
      setTimeout(() => resolveSession(session), 0);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return access;
}
