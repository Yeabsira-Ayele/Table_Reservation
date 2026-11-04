'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { StateMessage } from '@/components/ui/state-message';
import { getAdminItems } from '@/lib/itemsApi';
import { useRoomEditorContext } from '@/providers/RoomEditorProvider';
import type { AdminItem } from '@/types/table';
import { TableManager } from './TableManager';

export function TablesView() {
  const { editor } = useRoomEditorContext();
  const [items, setItems] = useState<AdminItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    getAdminItems()
      .then((response) => {
        if (!active) return;
        setItems(response);
        setError(null);
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setItems(null);
        setError(cause instanceof Error ? cause.message : 'Could not load admin items.');
      });
    return () => { active = false; };
  }, [editor?.publishRevision, retry]);

  function itemChanged(updated: AdminItem) {
    setItems((current) => current?.map((item) => item.id === updated.id ? { ...item, ...updated } : item) ?? current);
  }

  if (!items && !error) return <Skeleton className="h-64" />;
  if (!items) {
    return (
      <StateMessage title="Couldn't load items" description={error ?? undefined}>
        <Button onClick={() => { setError(null); setRetry((current) => current + 1); }}>Try again</Button>
      </StateMessage>
    );
  }
  return <TableManager items={items} onItemChanged={itemChanged} />;
}
