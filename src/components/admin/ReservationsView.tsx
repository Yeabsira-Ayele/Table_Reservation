"use client";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StateMessage } from "@/components/ui/state-message";
import { useApi } from "@/hooks/use-api";
import { toReservation, type ApiReservation } from "@/lib/adapters";
import { ReservationsTable } from "./ReservationsTable";

export function ReservationsView() {
  const { data, error, loading, reload } = useApi<ApiReservation[]>("/admin/reservations");
  if (loading) return <Skeleton className="h-64" />;
  if (error || !data) {
    return (
      <StateMessage title="Couldn't load reservations" description={error ?? undefined}>
        <Button onClick={reload}>Try again</Button>
      </StateMessage>
    );
  }
  return <ReservationsTable reservations={data.map(toReservation)} />;
}
