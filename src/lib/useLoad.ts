import { useCallback, useEffect, useRef, useState } from 'react';

/** Loads data on mount and whenever `load` changes. Keeps the old data visible while reloading. */
export function useLoad<D>(load: () => Promise<D>) {
  const [data, setData] = useState<D | null>(null);
  const [failed, setFailed] = useState(false);
  const latest = useRef(0);

  const reload = useCallback(async () => {
    const run = ++latest.current;
    try {
      const next = await load();
      if (run === latest.current) {
        setData(next);
        setFailed(false);
      }
    } catch (e) {
      console.error(e);
      if (run === latest.current) setFailed(true);
    }
  }, [load]);

  useEffect(() => {
    void reload();
    const counter = latest;
    return () => {
      counter.current++;
    };
  }, [reload]);

  return { data, failed, reload };
}
