'use client';

import { useCallback, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { StateMessage } from '@/components/ui/state-message';
import { api } from '@/lib/api';
import { loadScene, type LoadedScene } from '@/lib/sceneApi';
import type { DraftResponse } from '@/types/layout';
import type { Table } from '@/types/legacy-table';
import { SceneEditor } from './SceneEditor';

type Loaded = { scene: LoadedScene; tables: Table[]; layout: DraftResponse };

export function SceneView() {
  const [data, setData] = useState<Loaded | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  // Tables and their layout version/draft are loaded together, like on the Tables screen.
  useEffect(() => {
    let live = true;
    Promise.all([loadScene(), api<Table[]>('/admin/tables'), api<DraftResponse>('/admin/layout/draft')])
      .then(([scene, tables, layout]) => {
        if (!live) return;
        setData({ scene, tables, layout });
        setError(null);
      })
      .catch((e: Error) => live && setError(e.message));
    return () => {
      live = false;
    };
  }, [tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);

  if (!data && !error) return <Skeleton className="h-96" />;
  if (!data) {
    return (
      <StateMessage title="Couldn't load the 3D scene" description={error ?? undefined}>
        <Button onClick={() => { setError(null); reload(); }}>Try again</Button>
      </StateMessage>
    );
  }
  return (
    <div className="space-y-3">
      {flash && <p role="status" className="rounded-xl bg-success/15 px-4 py-3 text-sm text-success">{flash}</p>}
      {/* A new table-layout version means a fresh editor that starts from the reloaded data. */}
      <SceneEditor
        key={`${data.scene.version}-${data.layout.version}`}
        loaded={data.scene}
        published={data.tables}
        tableVersion={data.layout.version}
        serverDraft={data.layout.draft}
        onPublished={(m) => { setFlash(m); reload(); }}
      />
    </div>
  );
}
