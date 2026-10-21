'use client';

import { useCallback, useMemo, useState } from 'react';
import { slotKey, tableStatus } from '@/lib/availability';
import { TABLES } from '@/lib/tables';
import type { MarkerState, Reservations, TableStatus, ViewMode } from '@/lib/types';
import FilterPanel, { type Counts } from './FilterPanel';
import Header from './Header';
import TablePanel from './TablePanel';
import Viewport from './Viewport';

export default function ReservationApp() {
  const [date, setDate] = useState('2026-10-19');
  const [time, setTime] = useState('19:00');
  const [guests, setGuests] = useState(2);
  const [reservations, setReservations] = useState<Reservations>({});
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [view, setView] = useState<ViewMode>('3d');

  const statuses = useMemo(() => {
    const map: Record<number, TableStatus> = {};
    for (const t of TABLES) map[t.id] = tableStatus(t, date, time, guests, reservations);
    return map;
  }, [date, time, guests, reservations]);

  const markers = useMemo(() => {
    const map: Record<number, MarkerState> = {};
    for (const t of TABLES) {
      map[t.id] = selectedId === t.id && statuses[t.id] === 'available' ? 'selected' : statuses[t.id];
    }
    return map;
  }, [statuses, selectedId]);

  const counts = useMemo<Counts>(() => {
    const c: Counts = { available: 0, selected: 0, reserved: 0, occupied: 0, too_small: 0 };
    for (const t of TABLES) c[markers[t.id]]++;
    return c;
  }, [markers]);

  const selected = TABLES.find((t) => t.id === selectedId) ?? null;

  const handlePick = useCallback((id: number | null) => {
    setSelectedId(id);
    setMessage('');
  }, []);

  const withClear = <T,>(setter: (v: T) => void) => (v: T) => {
    setter(v);
    setMessage('');
  };

  const reserve = () => {
    if (!selected) return;
    setReservations((prev) => ({ ...prev, [slotKey(date, time) + selected.id]: true }));
    setMessage(`Table ${selected.id} reserved for ${guests} on ${date} at ${time}. Thank you!`);
  };

  return (
    <div className="grid h-dvh grid-rows-[76px_1fr] overflow-hidden max-[900px]:block max-[900px]:h-auto max-[900px]:overflow-auto">
      <Header view={view} onViewChange={setView} />
      <main className="relative grid min-h-0 grid-cols-[minmax(0,1fr)] max-[900px]:flex max-[900px]:flex-col">
        <FilterPanel
          date={date}
          time={time}
          guests={guests}
          counts={counts}
          onDate={withClear(setDate)}
          onTime={withClear(setTime)}
          onGuests={withClear(setGuests)}
        />
        <Viewport view={view} markers={markers} onPick={handlePick} onResetView={() => setView('3d')} />
        <TablePanel
          table={selected}
          status={selected ? statuses[selected.id] : null}
          message={message}
          onClose={() => handlePick(null)}
          onReserve={reserve}
        />
      </main>
    </div>
  );
}