"use client";

import { useCallback, useEffect, useState } from "react";
import { authedFetch } from "./use-api";

// Data is remembered with the path it came from, so a new filter or tab shows the loading state
// instead of the previous list or a false "nothing here"; reloading the same path keeps it on screen.
export function useApiData<T>(path: string | null) {
  const [state, setState] = useState<{ path: string | null; data: T | null; error: string | null }>({ path: null, data: null, error: null });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!path) return;
    let active = true;
    authedFetch<T>(path)
      .then((result) => active && setState({ path, data: result, error: null }))
      .catch((e: Error) => active && setState((prev) => ({ path, data: prev.path === path ? prev.data : null, error: e.message })));
    return () => {
      active = false;
    };
  }, [path, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const current = state.path === path;
  const data = current ? state.data : null;
  const error = current ? state.error : null;
  return { data, error, reload, loading: data === null && error === null };
}
