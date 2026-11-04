'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { clearCatalogCache, getCatalog } from '@/lib/catalog';
import type { Catalog } from '@/types/table';

export interface CatalogContextValue {
  catalog: Catalog | null;
  loading: boolean;
  error: string | null;
  retry: () => void;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getCatalog().then((result) => {
      if (!active) return;
      setCatalog(result);
      setError(null);
      setLoading(false);
    }).catch((cause: unknown) => {
      if (!active) return;
      setError(cause instanceof Error ? cause.message : 'Could not load the item catalog.');
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [attempt]);

  const retry = useCallback(() => {
    clearCatalogCache();
    setAttempt((value) => value + 1);
  }, []);
  const value = useMemo(
    () => ({ catalog, loading, error, retry }),
    [catalog, loading, error, retry],
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): CatalogContextValue {
  const context = useContext(CatalogContext);
  if (!context) throw new Error('useCatalog must be used within CatalogProvider.');
  return context;
}
