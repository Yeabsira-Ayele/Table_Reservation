'use client';

import { useCallback, useEffect, useState } from 'react';
import { fetchLayout } from '@/lib/layoutApi';
import type { LayoutResponse } from '@/types/table';

export function useLiveLayout() {
  const [layout, setLayout] = useState<LayoutResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchLayout().then((result) => {
      if (!active) return;
      setLayout(result);
      setError(null);
      setLoading(false);
    }).catch((cause: unknown) => {
      if (!active) return;
      setError(cause instanceof Error ? cause.message : 'Could not load the published layout.');
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [attempt]);

  const reload = useCallback(() => setAttempt((value) => value + 1), []);
  return { layout, error, loading, reload };
}
