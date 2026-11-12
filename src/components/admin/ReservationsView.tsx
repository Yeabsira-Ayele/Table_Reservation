'use client';

import { useCallback, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { LoadingStatus } from '@/components/ui/loading';
import { Skeleton } from '@/components/ui/skeleton';
import { StateMessage } from '@/components/ui/state-message';
import { getAdminBookings } from '@/lib/reservationsApi';
import { ReservationsTable } from './ReservationsTable';
import { SeatedGuestsSimulation } from './SeatedGuestsSimulation';
import type { AdminBooking, ReservationStatus } from '@/types/admin';
import { humanizeApiError } from '@/lib/api';
import { todayInRestaurant } from '@/lib/bookingTime';

const TAKE = 50;
type StatusFilter = '' | ReservationStatus;

export function ReservationsView() {
  const [date, setDate] = useState('');
  const [status, setStatus] = useState<StatusFilter>('');
  const [skip, setSkip] = useState(0);
  const [reservations, setReservations] = useState<AdminBooking[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(0);

  const reload = useCallback(() => {
    setLoading(true);
    setRefresh((current) => current + 1);
  }, []);

  useEffect(() => {
    let active = true;
    getAdminBookings({ date: date || undefined, status: status || undefined, skip, take: TAKE })
      .then((rows) => {
        if (!active) return;
        setReservations(rows);
        setError(null);
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setReservations(null);
        setError(humanizeApiError(cause));
      })
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [date, refresh, skip, status]);

  if (loading && !reservations) return <Skeleton className="h-64" />;
  if (error && !reservations) {
    return (
      <StateMessage title="Couldn't load reservations" description={error}>
        <Button onClick={reload}>Try again</Button>
      </StateMessage>
    );
  }
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <label className="block text-sm">
          <span className="mb-1 block text-muted-foreground">Date</span>
          <input type="date" className="rounded-lg border border-border bg-background px-3 py-2" value={date} onChange={(event) => { setLoading(true); setSkip(0); setDate(event.target.value); }} />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-muted-foreground">Status</span>
          <select className="rounded-lg border border-border bg-background px-3 py-2" value={status} onChange={(event) => { setLoading(true); setSkip(0); setStatus(event.target.value as StatusFilter); }}>
            <option value="">All statuses</option>
            {['pending', 'confirmed', 'seated', 'completed', 'cancelled', 'no_show'].map((value) => <option key={value} value={value}>{value.replace('_', ' ')}</option>)}
          </select>
        </label>
        <Button variant="outline" loading={loading} onClick={reload}>Refresh</Button>
      </div>
      <SeatedGuestsSimulation date={date || todayInRestaurant()} refreshKey={refresh} />
      {error && <p role="alert" className="rounded-lg bg-danger/10 p-2 text-sm text-danger">{error}</p>}
      {loading && <LoadingStatus label="Loading reservations" />}
      {reservations && (
        <>
          <ReservationsTable reservations={reservations} onChanged={reload} />
          <div className="flex items-center justify-between">
            <Button variant="outline" disabled={skip === 0 || loading} onClick={() => { setLoading(true); setSkip((current) => Math.max(0, current - TAKE)); }}>Previous</Button>
            <span className="text-sm text-muted-foreground">{reservations.length ? `${skip + 1}–${skip + reservations.length}` : 'No results'}</span>
            <Button variant="outline" disabled={reservations.length < TAKE || loading} onClick={() => { setLoading(true); setSkip((current) => current + TAKE); }}>Next</Button>
          </div>
        </>
      )}
    </div>
  );
}
