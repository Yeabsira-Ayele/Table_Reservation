'use client';

import { useEffect, useMemo, useState } from 'react';
import Viewport from '@/components/Viewport';
import ReserveDialog from '@/components/ReserveDialog';
import type { Range } from '@/components/booking/TimeRangePicker';
import { useApi } from '@/hooks/use-api';
import { availabilityPath, toBackendId } from '@/lib/Tablemap';
import { TABLES } from '@/lib/threeLib/tables';
import { rangeLabel, todayInRestaurant } from '@/lib/threeLib/time';
import type { MarkerState, ViewMode } from '@/lib/types';
import type { TableAvailability } from '@/types/table';

export default function RestaurantSection() {
  const [view, setView] = useState<ViewMode>('3d');
  const [range, setRange] = useState<Range>(() => ({ date: todayInRestaurant(), from: '19:00', to: '21:00' }));
  const [pickedId, setPickedId] = useState<number | null>(null); // 3D layout id
  const [notice, setNotice] = useState('');

  // Real availability from the backend, for the chosen date and time range
  const { data, error, loading, reload } = useApi<TableAvailability[]>(availabilityPath(range));

  // Keep showing the previous result while the next one loads, so colours don't flicker
  const [tables, setTables] = useState<TableAvailability[] | null>(null);
  useEffect(() => {
    if (data) setTables(data);
  }, [data]);

  const byBackendId = useMemo(() => new Map((tables ?? []).map((t) => [t.table_id, t])), [tables]);

  const markers = useMemo(() => {
    const out: Record<number, MarkerState> = {};
    if (!tables) return out;
    for (const t of TABLES) {
      const bt = byBackendId.get(toBackendId(t.id));
      out[t.id] =
        t.id === pickedId
          ? 'selected'
          : !bt || bt.status !== 'available'
            ? 'occupied' // not in the backend, or switched off by the restaurant
            : bt.available
              ? 'available'
              : 'reserved';
    }
    return out;
  }, [tables, byBackendId, pickedId]);

  const freeCount = TABLES.filter((t) => byBackendId.get(toBackendId(t.id))?.available).length;

  const pickedBackend = pickedId === null ? undefined : byBackendId.get(toBackendId(pickedId));
  const reserveTable = pickedBackend
    ? { backendId: pickedBackend.table_id, name: pickedBackend.name, capacity: pickedBackend.seating_capacity }
    : null;

  function handlePick(id: number | null) {
    if (id === null) return;
    if (!tables) {
      setNotice('Availability is still loading. Try again in a moment.');
      return;
    }
    const bt = byBackendId.get(toBackendId(id));
    if (!bt || !bt.available) {
      setNotice(`${bt?.name ?? `Table ${id}`} isn't available ${rangeLabel(range.from, range.to)}. Pick another table or time.`);
      return;
    }
    setNotice('');
    setPickedId(id);
  }

  // Hide the notice by itself
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(''), 4500);
    return () => clearTimeout(t);
  }, [notice]);

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mb-8 text-center">
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Explore Our Restaurant</h2>
        <p className="mt-3 text-base opacity-70">
          Pick a time, then click a green table to reserve it.
        </p>
      </div>

      {/* The 3D view fills its parent, so this wrapper must have a height */}
      <div className="h-[70vh] min-h-[520px] w-full overflow-hidden bg-black shadow-xl">
        <Viewport
          view={view}
          markers={markers}
          onPick={handlePick}
          onResetView={() => setView('3d')}
          onViewChange={setView}
          range={range}
          onRangeChange={(r) => {
            setRange(r);
            setNotice('');
          }}
          freeCount={freeCount}
          totalCount={TABLES.length}
          loading={loading}
        >
          {(notice || (error && !tables)) && (
            <div
              role="status"
              className="absolute left-1/2 top-3 z-20 w-[min(92%,26rem)] -translate-x-1/2 rounded-xl border border-border bg-card/95 px-4 py-2.5 text-center text-sm text-foreground shadow-lg backdrop-blur"
            >
              {notice || (
                <>
                  Couldn&apos;t load availability.{' '}
                  <button type="button" className="font-semibold underline" onClick={reload}>
                    Try again
                  </button>
                </>
              )}
            </div>
          )}

          <ReserveDialog
            open={pickedId !== null && reserveTable !== null}
            table={reserveTable}
            range={range}
            onClose={() => setPickedId(null)}
            onBooked={reload}
          />
        </Viewport>
      </div>
    </section>
  );
}