'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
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
  const activeRef = useRef(false);
  const requestIdRef = useRef(0);

  const refresh = useCallback(async () => {
    const currentRequestId = ++requestIdRef.current;
    try {
      const result = await fetchLayout();
      if (!activeRef.current || currentRequestId !== requestIdRef.current) return;
      setLayout((current) => current && layoutDocumentsEqual(current, result) ? current : result);
      setError(null);
    } catch (cause: unknown) {
      if (!activeRef.current || currentRequestId !== requestIdRef.current) return;
      setError(cause instanceof Error ? cause.message : 'Could not load the published layout.');
    } finally {
      if (activeRef.current && currentRequestId === requestIdRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    activeRef.current = true;
    const currentRequestId = ++requestIdRef.current;
    void fetchLayout()
      .then((result) => {
        if (!activeRef.current || currentRequestId !== requestIdRef.current) return;
        setLayout((current) => current && layoutDocumentsEqual(current, result) ? current : result);
        setError(null);
      })
      .catch((cause: unknown) => {
        if (!activeRef.current || currentRequestId !== requestIdRef.current) return;
        setError(cause instanceof Error ? cause.message : 'Could not load the published layout.');
      })
      .finally(() => {
        if (activeRef.current && currentRequestId === requestIdRef.current) setLoading(false);
      });
    const onLayoutUpdated = () => void refresh();
    const onStorage = (event: StorageEvent) => {
      if (event.key === PUBLIC_LAYOUT_UPDATED_STORAGE_KEY) onLayoutUpdated();
    };

    window.addEventListener(PUBLIC_LAYOUT_UPDATED_EVENT, onLayoutUpdated);
    window.addEventListener('storage', onStorage);
    return () => {
      activeRef.current = false;
      requestIdRef.current += 1;
      window.removeEventListener(PUBLIC_LAYOUT_UPDATED_EVENT, onLayoutUpdated);
      window.removeEventListener('storage', onStorage);
    };
  }, [attempt, refresh]);

  const reload = useCallback(() => {
    requestIdRef.current += 1;
    setLoading(true);
    setAttempt((value) => value + 1);
  }, []);
  return { layout, error, loading, reload, refresh };
}
