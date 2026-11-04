"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StateMessage } from "@/components/ui/state-message";
import { api } from "@/lib/api";
import type { DraftResponse } from "@/types/layout";
import type { Table } from "@/types/legacy-table";
import { TableManager } from "./TableManager";

type Loaded = { tables: Table[]; layout: DraftResponse };

export function TablesView() {
  const [data, setData] = useState<Loaded | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  // The tables and the layout version/draft are loaded together, so the editor never gets
  // tables from one version and a version number from another.
  useEffect(() => {
    let live = true;
    Promise.all([api<Table[]>("/admin/tables"), api<DraftResponse>("/admin/layout/draft")])
      .then(([tables, layout]) => {
        if (!live) return;
        setData({ tables, layout });
        setError(null);
      })
      .catch((e: Error) => live && setError(e.message));
    return () => { live = false; };
  }, [tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);

  if (!data && !error) return <Skeleton className="h-64" />;
  if (!data) {
    return (
      <StateMessage title="Couldn't load tables" description={error ?? undefined}>
        <Button onClick={() => { setError(null); reload(); }}>Try again</Button>
      </StateMessage>
    );
  }

  return (
    <div className="space-y-4">
      {flash && <p role="status" className="rounded-xl bg-success/15 px-4 py-3 text-sm text-success">{flash}</p>}
      {/* A new version means a new editor: it starts from the freshly loaded layout. */}
      <TableManager
        key={data.layout.version}
        initialTables={data.tables}
        version={data.layout.version}
        serverDraft={data.layout.draft}
        onPublished={(message) => { setFlash(message); reload(); }}
        onReload={() => { setFlash(null); reload(); }}
      />
    </div>
  );
}
