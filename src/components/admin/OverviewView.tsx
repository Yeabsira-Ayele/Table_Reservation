"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StateMessage } from "@/components/ui/state-message";
import { useApi } from "@/hooks/use-api";
import { toReservation, type ApiReservation } from "@/lib/adapters";
import { rangeLabel, todayInRestaurant } from "@/lib/threeLib/time";
import type { DashboardResponse } from "@/types/admin";
import type { Reservation } from "@/types/reservation";
import { StatCard } from "./StatCard";

export function OverviewView() {
  const stats = useApi<DashboardResponse>("/admin/dashboard");
  const list = useApi<ApiReservation[]>("/admin/reservations");

  if (stats.loading || list.loading) {
    return (
      <div role="status" aria-label="Loading">
        <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-24" />)}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }
  if (stats.error || list.error || !stats.data || !list.data) {
    return (
      <StateMessage title="Couldn't load the overview" description={stats.error ?? list.error ?? undefined}>
        <Button onClick={() => { stats.reload(); list.reload(); }}>Try again</Button>
      </StateMessage>
    );
  }
  return <Content stats={stats.data.data} reservations={list.data.map(toReservation)} />;
}

function Content({ stats, reservations }: { stats: DashboardResponse["data"]; reservations: Reservation[] }) {
  const today = todayInRestaurant(); // only runs in the browser, after the data has loaded
  const todays = reservations.filter((r) => r.reservation_date === today).sort((a, b) => a.start_time.localeCompare(b.start_time));
  const upcoming = reservations.filter((r) => r.reservation_date > today).length;

  return (
    <>
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Bookings today" value={todays.length} />
        <StatCard label="Upcoming" value={upcoming} />
        <StatCard label="Tables available" value={`${stats.availableTables}/${stats.totalTables}`} />
        <StatCard label="Customers" value={stats.totalCustomers} />
      </div>

      <Card>
        <CardTitle>Today</CardTitle>
        {todays.length === 0 ? (
          <p className="py-6 text-center text-muted-foreground">No bookings today yet.</p>
        ) : (
          <ul>
            {todays.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-border py-3 last:border-0">
                <div>
                  <p>
                    <span className="font-semibold">{rangeLabel(r.start_time, r.end_time)}</span>
                    <span className="text-muted-foreground"> · </span>
                    {r.first_name} {r.last_name}
                  </p>
                  <p className="text-sm text-muted-foreground">{r.table_name}{r.special_requests ? ` · ${r.special_requests}` : ""}</p>
                </div>
                <Badge>{r.phone_number}</Badge>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
