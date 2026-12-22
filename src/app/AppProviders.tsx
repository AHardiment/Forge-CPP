import { useEffect, type ReactNode } from 'react';
import { useForgeStore } from '@/stores/forgeStore';
import type { ThemeMode } from '@/types';

/** Keep the <html> class, colour-scheme and browser theme colour in sync with the saved theme. */
function applyTheme(theme: ThemeMode): void {
  const root = document.documentElement;
  root.classList.toggle('light', theme === 'light');
  root.classList.toggle('dark', theme === 'dark');
  root.style.colorScheme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'light' ? '#f6f7fb' : '#0a0d14');
}

/**
 * App-level wiring. The progress store rehydrates synchronously from
 * localStorage; this effect is a safety net so the app never waits on a
 * hydration flag that a blocked storage backend could leave unset.
 */
export function AppProviders({ children }: { children: ReactNode }) {
  const hydrated = useForgeStore((s) => s.hydrated);
  const setHydrated = useForgeStore((s) => s.setHydrated);
  const theme = useForgeStore((s) => s.settings.theme);

  useEffect(() => {
    if (!hydrated) setHydrated(true);
  }, [hydrated, setHydrated]);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  return <>{children}</>;
}
