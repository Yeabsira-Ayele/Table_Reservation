'use client';

import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { humanizeApiError } from '@/lib/api';
import { setItemAvailability } from '@/lib/itemsApi';
import type { AdminItem, ItemStatus } from '@/types/table';

function isBookable(item: AdminItem) {
  return item.category === 'SEATING' || item.category === 'SEAT';
}

export function TableManager({ items, onItemChanged }: {
  items: AdminItem[];
  onItemChanged: (item: AdminItem) => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function toggle(item: AdminItem) {
    const status: ItemStatus = item.status === 'AVAILABLE' ? 'UNAVAILABLE' : 'AVAILABLE';
    setError(null);
    setNotice(null);
    setBusyId(item.id);
    try {
      const updated = await setItemAvailability(item.id, status);
      onItemChanged({ ...item, ...updated });
      setNotice(`${item.name} is now ${status === 'AVAILABLE' ? 'available' : 'unavailable'}.`);
    } catch (cause) {
      setError(humanizeApiError(cause));
    } finally {
      setBusyId(null);
    }
  }

  const displayed = items
    .filter((item) => !item.parentId)
    .flatMap((parent) => [
      ...(isBookable(parent) || parent.children.some(isBookable)
        ? [{ item: parent, blockedBy: null as string | null }]
        : []),
      ...parent.children.filter(isBookable).map((child) => ({
        item: child,
        blockedBy: parent.status === 'UNAVAILABLE' ? parent.name : null,
      })),
    ]);

  return (
    <Card>
      <h2 className="mb-2 font-medium">Bookable items and availability</h2>
      <p className="mb-3 text-sm text-muted-foreground">
        Availability changes immediately and is independent of the layout draft.
      </p>
      {error && <p role="alert" className="mb-3 rounded-lg bg-danger/10 p-2 text-sm text-danger">{error}</p>}
      {notice && <p role="status" className="mb-3 rounded-lg bg-success/10 p-2 text-sm">{notice}</p>}
      {displayed.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">No bookable items have been published.</p>
      ) : (
        <ul className="divide-y divide-border">
          {displayed.map(({ item, blockedBy }) => {
            const bookable = isBookable(item);
            const available = item.status === 'AVAILABLE';
            return (
              <li key={item.id} className={`flex flex-wrap items-center justify-between gap-3 py-3 ${item.parentId ? 'pl-6' : ''}`}>
                <div className="min-w-0">
                  <p className="truncate font-medium">{item.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {item.parentId ? 'Generated seat' : `${item.typeKey} · ${item.category.replaceAll('_', ' ')}`}
                    {blockedBy ? ` · blocked by ${blockedBy}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {bookable ? (
                    <>
                      <Badge tone={blockedBy || !available ? 'danger' : 'success'}>
                        {blockedBy ? 'Blocked' : available ? 'Available' : 'Unavailable'}
                      </Badge>
                      <Button
                        size="sm"
                        variant="outline"
                        loading={busyId === item.id}
                        disabled={busyId === item.id}
                        aria-pressed={available}
                        onClick={() => void toggle(item)}
                      >
                        Set {available ? 'unavailable' : 'available'}
                      </Button>
                    </>
                  ) : <Badge>{item.name}</Badge>}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
