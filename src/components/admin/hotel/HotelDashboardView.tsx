"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StateMessage } from "@/components/ui/state-message";
import { humanizeApiError } from "@/lib/api";
import { hotelApi, type HotelDashboard } from "@/lib/hotelApi";

const STATS: { label: string; key: keyof Pick<HotelDashboard, "totalRooms" | "availableRooms" | "occupiedRooms" | "maintenanceRooms" | "todaysCheckIns" | "todaysCheckOuts" | "totalReservations" | "pendingReservations" | "cancelledReservations"> }[] = [
  { label: "Total rooms", key: "totalRooms" },
  { label: "Available now", key: "availableRooms" },
  { label: "Occupied now", key: "occupiedRooms" },
  { label: "Maintenance", key: "maintenanceRooms" },
  { label: "Today's check-ins", key: "todaysCheckIns" },
  { label: "Today's check-outs", key: "todaysCheckOuts" },
  { label: "Total bookings", key: "totalReservations" },
  { label: "Pending bookings", key: "pendingReservations" },
  { label: "Cancelled bookings", key: "cancelledReservations" },
];

export function HotelDashboardView() {
  const [data, setData] = useState<HotelDashboard | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    hotelApi.getDashboard().then((result) => {
      if (!active) return;
      setData(result);
      setError(null);
    }).catch((cause: unknown) => active && setError(humanizeApiError(cause)));
    return () => { active = false; };
  }, [attempt]);

  if (!data && !error) return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 9 }, (_, i) => <Skeleton key={i} className="h-28" />)}</div>;
  if (!data) return <StateMessage title="Couldn't load hotel dashboard" description={error ?? undefined}>
    <Button onClick={() => { setError(null); setAttempt((value) => value + 1); }}>Retry</Button>
  </StateMessage>;

  const maxTrend = Math.max(1, ...data.trend.map(({ count }) => count));
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {STATS.map(({ label, key }) => <Card key={key}>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-2 font-serif text-3xl font-semibold">{data[key]}</p>
        </Card>)}
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <Card>
          <h2 className="mb-4 font-medium">Most booked room types · last 90 days</h2>
          {data.topRoomTypes.length === 0 ? <p className="text-sm text-muted-foreground">No room type bookings yet.</p> : <ol className="space-y-3">
            {data.topRoomTypes.map((row) => <li key={row.roomTypeId} className="flex items-center justify-between gap-3 text-sm">
              <span>{row.name}</span><span className="font-medium">{row.count} {row.count === 1 ? "booking" : "bookings"}</span>
            </li>)}
          </ol>}
        </Card>
        <Card>
          <h2 className="mb-4 font-medium">Bookings created · last 30 days</h2>
          {data.trend.length === 0 ? <p className="text-sm text-muted-foreground">No booking trend data.</p> : <div className="max-h-72 space-y-2 overflow-y-auto">
            {data.trend.map(({ date, count }) => <div key={date} className="grid grid-cols-[5.5rem_1fr_2rem] items-center gap-2 text-xs">
              <span className="text-muted-foreground">{date.slice(5)}</span>
              <div className="h-3 overflow-hidden rounded bg-soft"><div className="h-full rounded bg-primary" style={{ width: `${Math.max(count > 0 ? 2 : 0, (count / maxTrend) * 100)}%` }} /></div>
              <span className="text-right">{count}</span>
            </div>)}
          </div>}
        </Card>
      </div>
    </div>
  );
}
