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
import { useRoomEditor } from '@/hooks/useRoomEditor';
import { api } from '@/lib/api';
import { useCatalog } from './CatalogProvider';
import type { AdminLayoutDraftResponse } from '@/types/layout';
import type { Catalog } from '@/types/table';

type Editor = ReturnType<typeof useRoomEditor>;
export type RoomEditorState = Editor;
interface RoomEditorContextValue {
  editor: Editor | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
}

const RoomEditorContext = createContext<RoomEditorContextValue | null>(null);

function LoadedRoomEditor({
  initial,
  catalog,
  children,
}: {
  initial: AdminLayoutDraftResponse;
  catalog: Catalog;
  children: ReactNode;
}) {
  const editor = useRoomEditor(initial, catalog);
  const value = useMemo(() => ({ editor, loading: false, error: null, reload: () => window.location.reload() }), [editor]);
  return <RoomEditorContext.Provider value={value}>{children}</RoomEditorContext.Provider>;
}

export function RoomEditorProvider({ children }: { children: ReactNode }) {
  const { catalog, loading: catalogLoading, error: catalogError } = useCatalog();
  const [initial, setInitial] = useState<AdminLayoutDraftResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    api<AdminLayoutDraftResponse>('/admin/layout/draft')
      .then((response) => {
        if (!active) return;
        setInitial(response);
        setError(null);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Could not load the room layout.');
      });
    return () => { active = false; };
  }, [attempt]);

  const reload = useCallback(() => {
    setInitial(null);
    setError(null);
    setAttempt((current) => current + 1);
  }, []);

  if (initial && catalog) {
    return <LoadedRoomEditor initial={initial} catalog={catalog}>{children}</LoadedRoomEditor>;
  }
  const value: RoomEditorContextValue = {
    editor: null,
    loading: !error && !catalogError && (catalogLoading || !initial),
    error: error ?? catalogError,
    reload: catalogError ? () => window.location.reload() : reload,
  };
  return <RoomEditorContext.Provider value={value}>{children}</RoomEditorContext.Provider>;
}

export function useRoomEditorContext(): RoomEditorContextValue {
  const context = useContext(RoomEditorContext);
  if (!context) throw new Error('useRoomEditorContext must be used within RoomEditorProvider.');
  return context;
}
