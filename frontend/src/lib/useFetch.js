import { useCallback, useEffect, useState } from "react";

// Loads data when `key` changes. Returns { data, error, loading, setData, reload }.
// `setData` lets a page update the list locally after a delete or edit.
export function useFetch(load, key) {
  const [version, setVersion] = useState(0);
  const token = `${key}:${version}`;
  const [state, setState] = useState({ token: null, data: null, error: "" });

  useEffect(() => {
    let cancelled = false;
    load()
      .then((data) => {
        if (!cancelled) setState({ token, data, error: "" });
      })
      .catch((err) => {
        if (!cancelled) setState({ token, data: null, error: err.message });
      });
    return () => {
      cancelled = true;
    };
    // `load` is a new function on every render, the key tells us when to fetch again
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const current = state.token === token;
  const setData = useCallback(
    (update) =>
      setState((s) => ({ ...s, data: typeof update === "function" ? update(s.data) : update })),
    [],
  );
  const reload = useCallback(() => setVersion((v) => v + 1), []);

  return {
    data: current ? state.data : null,
    error: current ? state.error : "",
    loading: !current,
    setData,
    reload,
  };
}
