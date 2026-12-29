import { router } from 'expo-router';
import { useEffect } from 'react';

import { Preloader } from '@/components/preloader';
import { authClient } from '@/lib/auth-client';

// The preloader plays while the saved session is checked, then the app opens Home (signed in)
// or Login (signed out).
const PRELOAD_MS = 2800;

export default function SplashScreen() {
  useEffect(() => {
    let cancelled = false;
    // A network failure (offline, server down) just means "not signed in" here.
    const session = authClient.getSession().catch(() => ({ data: null }));
    const timer = setTimeout(async () => {
      const { data } = (await session) as { data: unknown };
      if (!cancelled) router.replace(data ? '/home' : '/login');
    }, PRELOAD_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  return <Preloader durationMs={PRELOAD_MS} />;
}
