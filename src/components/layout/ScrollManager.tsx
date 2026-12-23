import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

/** Scrolls to #sections from any route, and to the top when the page changes. */
export default function ScrollManager() {
  const location = useLocation();
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    const changedPage = lastPath.current !== location.pathname;
    lastPath.current = location.pathname;
    if (location.hash) {
      document.getElementById(location.hash.slice(1))?.scrollIntoView(changedPage ? { behavior: 'instant' } : undefined);
    } else if (changedPage) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [location]);

  return null;
}
