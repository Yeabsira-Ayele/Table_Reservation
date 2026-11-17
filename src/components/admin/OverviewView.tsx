"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StateMessage } from "@/components/ui/state-message";
import { useApi } from "@/hooks/use-api";
import { apiTime } from "@/lib/apiDateTime";
import { rangeLabel, todayInRestaurant } from "@/lib/bookingTime";
import type { DashboardResponse } from "@/types/admin";
import type { AdminBooking } from "@/types/admin";
import { StatCard } from "./StatCard";
import { HotelTodayCard } from "./hotel/HotelTodayCard";

export function OverviewView() {
  const stats = useApi<DashboardResponse>("/admin/dashboard");
  const today = todayInRestaurant();
  const list = useApi<AdminBooking[]>(`/admin/reservations?date=${today}&skip=0&take=50`);

  if (stats.loading || list.loading) {
    return (
      <div role="status" aria-label="Loading dashboard data" aria-busy="true">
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
  return (
    <>
      <Content stats={stats.data.data} reservations={list.data} />
      <HotelTodayCard />
    </>
  );
}

function Content({ stats, reservations }: { stats: DashboardResponse["data"]; reservations: AdminBooking[] }) {
  const todays = reservations.sort((a, b) => apiTime(a.startTime).localeCompare(apiTime(b.startTime)));

  return (
    <>
      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Bookings today" value={stats.todayBookings} />
        <StatCard label="Total bookings" value={stats.totalBookings} />
        <StatCard label="Items available" value={`${stats.availableItems}/${stats.totalItems}`} />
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
                    <span className="font-semibold">{rangeLabel(apiTime(r.startTime), apiTime(r.endTime))}</span>
                    <span className="text-muted-foreground"> · </span>
                    {r.guestName}
                  </p>
                  <p className="text-sm text-muted-foreground">{r.items.map(({ item }) => item.name).join(', ')}{r.specialRequests ? ` · ${r.specialRequests}` : ""}</p>
                </div>
                <Badge>{r.guestPhone}</Badge>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
