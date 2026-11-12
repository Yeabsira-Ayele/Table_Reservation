'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { LoadingStatus } from '@/components/ui/loading';
import { UnifiedLayoutRenderer } from '@/components/UnifiedLayoutViewer';
import { useCatalog } from '@/providers/CatalogProvider';
import { useLiveLayout } from '@/hooks/useLiveLayout';
import { humanizeApiError } from '@/lib/api';
import { getAdminBookings } from '@/lib/reservationsApi';
import { seatedGuestCounts } from '@/lib/seatedGuests';
import type { AdminBooking } from '@/types/admin';

const PAGE_SIZE = 100;
type BookingResult =
  | { requestKey: string; counts: Readonly<Record<string, number>> }
  | { requestKey: string; error: string };

async function getSeatedBookings(date: string): Promise<AdminBooking[]> {
  const bookings: AdminBooking[] = [];
  let skip = 0;
  while (true) {
    const page = await getAdminBookings({ date, status: 'seated', skip, take: PAGE_SIZE });
    bookings.push(...page);
    if (page.length < PAGE_SIZE) return bookings;
    skip += PAGE_SIZE;
  }
}

export function SeatedGuestsSimulation({
  date,
  refreshKey,
}: {
  date: string;
  refreshKey: number;
}) {
  const { catalog, error: catalogError, loading: catalogLoading, retry: retryCatalog } = useCatalog();
  const { layout, error: layoutError, loading: layoutLoading, reload: reloadLayout } = useLiveLayout();
  const [bookingResult, setBookingResult] = useState<BookingResult | null>(null);
  const [bookingAttempt, setBookingAttempt] = useState(0);
  const requestKey = `${date}:${refreshKey}:${bookingAttempt}`;

  useEffect(() => {
    let active = true;
    getSeatedBookings(date)
      .then((bookings) => {
        if (!active) return;
        setBookingResult({ requestKey, counts: seatedGuestCounts(bookings) });
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setBookingResult({ requestKey, error: humanizeApiError(cause) });
      });
    return () => { active = false; };
  }, [date, refreshKey, requestKey]);

  const currentResult = bookingResult?.requestKey === requestKey ? bookingResult : null;
  const counts = currentResult && 'counts' in currentResult ? currentResult.counts : null;
  const bookingError = currentResult && 'error' in currentResult ? currentResult.error : null;
  const resourceError = bookingError ?? catalogError ?? layoutError;
  const loading = !currentResult || catalogLoading || layoutLoading;
  return (
    <section className="space-y-3 rounded-xl border border-border p-3">
      <div>
        <h2 className="font-medium">Seating simulation</h2>
        <p className="text-sm text-muted-foreground">
          Guests appear at their seats after a reservation is marked seated. Showing {date}.
        </p>
      </div>
      {loading && <LoadingStatus label="Loading seating simulation" />}
      {resourceError && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-danger/10 p-2 text-sm text-danger">
          <span>{resourceError}</span>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              if (bookingError) setBookingAttempt((current) => current + 1);
              if (catalogError) retryCatalog();
              if (layoutError) reloadLayout();
            }}
          >
            Try again
          </Button>
        </div>
      )}
      {!loading && !resourceError && catalog && layout && counts && (
        <div className="h-[min(60vh,42rem)] min-h-80 overflow-hidden rounded-lg border border-border bg-background">
          <UnifiedLayoutRenderer
            layout={layout}
            catalog={catalog}
            seatedGuestCounts={counts}
            className="h-full"
            emptyStateText="No published floor plan."
          />
        </div>
      )}
    </section>
  );
}
