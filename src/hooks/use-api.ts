"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

// Loads a GET path. Shows "loading" again whenever the path changes.
export function useApi<T>(path: string) {
  const [tick, setTick] = useState(0);
  const [res, setRes] = useState<{ path: string; data: T | null; error: string | null } | null>(null);

  useEffect(() => {
    let live = true;
    api<T>(path)
      .then((data) => live && setRes({ path, data, error: null }))
      .catch((e: Error) => live && setRes({ path, data: null, error: e.message }));
    return () => { live = false; };
  }, [path, tick]);

  const ready = res?.path === path;
  return {
    data: ready ? res.data : null,
    error: ready ? res.error : null,
    loading: !ready,
    reload: () => setTick((t) => t + 1),
  };
}
