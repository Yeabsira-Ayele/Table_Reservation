'use client';

import { useEffect, useMemo, useState } from 'react';
import Viewport from '@/components/Viewport';
import ReserveDialog from '@/components/ReserveDialog';
import type { Range } from '@/components/booking/TimeRangePicker';
import { useApi } from '@/hooks/use-api';
import { useSceneLayout } from '@/hooks/useSceneLayout';
import { availabilityPath } from '@/lib/Tablemap';
import { toTableDef } from '@/lib/threeLib/layout';
import { rangeLabel, todayInRestaurant } from '@/lib/threeLib/time';
import type { MarkerState, TableDef, ViewMode } from '@/lib/types';
import { CATEGORY_LABEL, type TableAvailability, type TableCategory } from '@/types/legacy-table';

export default function RestaurantSection() {
  const [view, setView] = useState<ViewMode>('3d');
  const [range, setRange] = useState<Range>(() => ({ date: todayInRestaurant(), from: '19:00', to: '21:00' }));
  const [pickedId, setPickedId] = useState<number | null>(null); // backend table_id
  const [notice, setNotice] = useState('');
  const scene = useSceneLayout(); // decor and floor finish saved by the admin

  // Real availability from the backend, for the chosen date and time range
  const { data, error, loading, reload } = useApi<TableAvailability[]>(availabilityPath(range));

  // Keep showing the previous result while the next one loads, so colours don't flicker
  const [tables, setTables] = useState<TableAvailability[] | null>(null);
  useEffect(() => {
    if (data) setTables(data);
  }, [data]);

  const byBackendId = useMemo(() => new Map((tables ?? []).map((t) => [t.table_id, t])), [tables]);

  // What the 3D scene draws: straight from the backend rows (position, shape, size, seats).
  const layout = useMemo<TableDef[]>(
    () => (tables ?? []).map(toTableDef).filter((t): t is TableDef => t !== null),
    [tables],
  );

  const markers = useMemo(() => {
    const out: Record<number, MarkerState> = {};
    for (const t of layout) {
      const bt = byBackendId.get(t.id);
      out[t.id] =
        t.id === pickedId
          ? 'selected'
          : !bt || bt.status !== 'available'
            ? 'occupied' // switched off by the restaurant
            : bt.available
              ? 'available'
              : bt.state === 'occupied'
                ? 'occupied'
                : bt.state === 'too_small'
                  ? 'too_small'
                  : 'reserved';
    }
    return out;
  }, [layout, byBackendId, pickedId]);

  const freeCount = layout.filter((t) => byBackendId.get(t.id)?.available).length;

  const pickedBackend = pickedId === null ? undefined : byBackendId.get(pickedId);
  const reserveTable = pickedBackend
    ? {
        backendId: pickedBackend.table_id,
        name: pickedBackend.name,
        capacity: pickedBackend.seating_capacity,
        place: pickedBackend.zone?.name,
        kind: CATEGORY_LABEL[pickedBackend.category as TableCategory],
      }
    : null;

  function handlePick(id: number | null) {
    if (id === null) return;
    if (!tables) {
      setNotice('Availability is still loading. Try again in a moment.');
      return;
    }
    const bt = byBackendId.get(id);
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
          tables={layout}
          view={view}
          markers={markers}
          sceneObjects={scene.objects}
          floor={scene.floor}
          parts={scene.parts}
          onPick={handlePick}
          onResetView={() => setView('3d')}
          onViewChange={setView}
          range={range}
          onRangeChange={(r) => {
            setRange(r);
            setNotice('');
          }}
          freeCount={freeCount}
          totalCount={layout.length}
          loading={loading}
        >
          {(notice || (error && !tables) || (tables && layout.length === 0)) && (
            <div
              role="status"
              className="absolute left-1/2 top-3 z-20 w-[min(92%,26rem)] -translate-x-1/2 rounded-xl border border-border bg-card/95 px-4 py-2.5 text-center text-sm text-foreground shadow-lg backdrop-blur"
            >
              {notice || (tables && layout.length === 0 ? 'No tables have been placed on the floor plan yet.' : (
                <>
                  Couldn&apos;t load availability.{' '}
                  <button type="button" className="font-semibold underline" onClick={reload}>
                    Try again
                  </button>
                </>
              ))}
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