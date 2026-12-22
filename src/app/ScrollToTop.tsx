import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Resets scroll position on route change, except when a hash targets an anchor. */
export function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) return;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);

  return null;
}
