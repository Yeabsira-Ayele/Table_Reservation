'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  fetchLayout,
  layoutDocumentsEqual,
  PUBLIC_LAYOUT_UPDATED_EVENT,
  PUBLIC_LAYOUT_UPDATED_STORAGE_KEY,
} from '@/lib/layoutApi';
import type { LayoutDocument } from '@/types/table';

export function useLiveLayout() {
  const [layout, setLayout] = useState<LayoutDocument | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    let requestId = 0;
    const refresh = async (showLoading: boolean) => {
      const currentRequestId = ++requestId;
      if (showLoading) setLoading(true);
      try {
        const result = await fetchLayout();
        if (!active || currentRequestId !== requestId) return;
        setLayout((current) => current && layoutDocumentsEqual(current, result) ? current : result);
        setError(null);
      } catch (cause: unknown) {
        if (!active || currentRequestId !== requestId) return;
        setError(cause instanceof Error ? cause.message : 'Could not load the published layout.');
      } finally {
        if (active && currentRequestId === requestId) setLoading(false);
      }
    };
    const onLayoutUpdated = () => void refresh(false);
    const onStorage = (event: StorageEvent) => {
      if (event.key === PUBLIC_LAYOUT_UPDATED_STORAGE_KEY) onLayoutUpdated();
    };

    void refresh(true);
    window.addEventListener(PUBLIC_LAYOUT_UPDATED_EVENT, onLayoutUpdated);
    window.addEventListener('storage', onStorage);
    return () => {
      active = false;
      window.removeEventListener(PUBLIC_LAYOUT_UPDATED_EVENT, onLayoutUpdated);
      window.removeEventListener('storage', onStorage);
    };
  }, [attempt]);

  const reload = useCallback(() => setAttempt((value) => value + 1), []);
  return { layout, error, loading, reload };
}
