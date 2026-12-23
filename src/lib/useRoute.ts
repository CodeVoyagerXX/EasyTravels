import { useEffect, useState } from 'react';
import type { Place } from '../types';
import { getRoute, type RouteResult } from './geo';

/** Road route between two places. `route` is null until both are set and measured. */
export function useRoute(from: Place | null, to: Place | null) {
  const key = from && to ? `${from.lat},${from.lng};${to.lat},${to.lng}` : null;
  const [state, setState] = useState<{ key: string; route: RouteResult } | null>(null);

  useEffect(() => {
    if (!key || !from || !to) return;
    const ctrl = new AbortController();
    getRoute(from, to, ctrl.signal).then(
      (route) => !ctrl.signal.aborted && setState({ key, route }),
      () => undefined, // only rejects when aborted
    );
    return () => ctrl.abort();
    // The key covers both places' coordinates.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const route = state && state.key === key ? state.route : null;
  return { route, loading: !!key && !route };
}
