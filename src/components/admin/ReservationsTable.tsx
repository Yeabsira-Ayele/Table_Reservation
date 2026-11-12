'use client';

import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { humanizeApiError } from '@/lib/api';
import { NEXT_BOOKING_STATUSES } from '@/lib/reservationStatus';
import { updateBookingStatus } from '@/lib/reservationsApi';
import type { AdminBooking, ReservationStatus } from '@/types/admin';
import { apiDate, apiTime } from '@/lib/apiDateTime';

export type AdminReservation = AdminBooking;

export function ReservationsTable({
  reservations,
  onChanged,
}: {
  reservations: AdminReservation[];
  onChanged: () => void;
}) {
  const [updates, setUpdates] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [busyStatus, setBusyStatus] = useState<ReservationStatus | null>(null);

  async function changeStatus(reservation: AdminReservation, status: ReservationStatus) {
    setUpdates((current) => ({ ...current, [reservation.id]: '' }));
    setBusyId(reservation.id);
    setBusyStatus(status);
    try {
      await updateBookingStatus(reservation.id, status);
      onChanged();
    } catch (cause) {
      setUpdates((current) => ({
        ...current,
        [reservation.id]: humanizeApiError(cause),
      }));
    } finally {
      setBusyId(null);
      setBusyStatus(null);
    }
  }

  if (reservations.length === 0) {
    return <Card><p className="py-6 text-center text-muted-foreground">No reservations match these filters.</p></Card>;
  }
  return (
    <ul className="space-y-3">
      {reservations.map((reservation) => (
        <li key={reservation.id}>
          <Card className="space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-medium">{reservation.guestName}</p>
                {reservation.guestPhone && <p className="text-sm text-muted-foreground">{reservation.guestPhone}</p>}
                <p className="mt-1 text-sm">{apiDate(reservation.date)} · {apiTime(reservation.startTime)}–{apiTime(reservation.endTime)}</p>
                <p className="text-sm text-muted-foreground">
                  {reservation.mode} · {reservation.partySize} {reservation.partySize === 1 ? 'guest' : 'guests'}
                  {reservation.guestEmail ? ` · ${reservation.guestEmail}` : ''}
                </p>
              </div>
              <Badge>{reservation.status.replace('_', ' ')}</Badge>
            </div>
            <div>
              <p className="text-xs font-medium uppercase text-muted-foreground">Booked units</p>
              <ul className="mt-1 flex flex-wrap gap-2">
                {reservation.items.map(({ item }) => <li key={item.id} className="rounded-full bg-soft px-2 py-1 text-sm">{item.name}</li>)}
              </ul>
            </div>
            {reservation.specialRequests && <p className="text-sm"><span className="font-medium">Special requests:</span> {reservation.specialRequests}</p>}
            {reservation.confirmationCode && <p className="text-xs text-muted-foreground">Confirmation: {reservation.confirmationCode}</p>}
            {NEXT_BOOKING_STATUSES[reservation.status].length > 0 && (
              <div className="flex flex-wrap gap-2">
                {NEXT_BOOKING_STATUSES[reservation.status].map((next) => (
                  <Button
                    key={next}
                    size="sm"
                    variant={next === 'cancelled' || next === 'no_show' ? 'outline' : undefined}
                    loading={busyId === reservation.id && busyStatus === next}
                    disabled={busyId === reservation.id}
                    onClick={() => void changeStatus(reservation, next)}
                  >{next === 'no_show' ? 'Mark no-show' : next === 'completed' ? 'Complete' : next[0]!.toUpperCase() + next.slice(1)}</Button>
                ))}
              </div>
            )}
            {updates[reservation.id] && <p role="alert" className="rounded-lg bg-danger/10 p-2 text-sm text-danger">{updates[reservation.id]}</p>}
          </Card>
        </li>
      ))}
    </ul>
  );
}
