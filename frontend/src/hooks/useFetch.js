import { useState, useEffect, useCallback, useRef } from 'react';

const useFetch = (fetcher, deps = [], options = {}) => {
  const { enabled = true, initialData = null } = options;
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(Boolean(enabled));
  const [error, setError] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);
  const fetcherRef = useRef(fetcher);
  const requestIdRef = useRef(0);
  const depsKey = JSON.stringify(deps);

  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  const refetch = useCallback(() => {
    setReloadTick((tick) => tick + 1);
  }, []);

  useEffect(() => {
    if (!enabled) return undefined;

    const requestId = ++requestIdRef.current;
    let active = true;

    Promise.resolve().then(async () => {
      if (!active) return;
      setLoading(true);
      setError(null);

      try {
        const result = await fetcherRef.current();
        if (active && requestId === requestIdRef.current) {
          setData(result);
        }
      } catch (err) {
        if (active && requestId === requestIdRef.current) {
          setError(err instanceof Error ? err : new Error('Gagal memuat data'));
        }
      } finally {
        if (active && requestId === requestIdRef.current) {
          setLoading(false);
        }
      }
    });

    return () => {
      active = false;
    };
  }, [enabled, depsKey, reloadTick]);

  return { data, loading: enabled ? loading : false, error, refetch };
};

export default useFetch;
