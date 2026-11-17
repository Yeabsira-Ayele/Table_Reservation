"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { humanizeApiError } from "@/lib/api";
import { hotelApi, type HotelDashboard } from "@/lib/hotelApi";

export function HotelTodayCard() {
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

  if (!data && !error) return <Card className="mt-5"><Skeleton className="h-28" /></Card>;
  if (!data) return <Card className="mt-5">
    <CardTitle>Hotel today</CardTitle>
    <p role="alert" className="text-sm text-danger">{error}</p>
    <Button className="mt-3" size="sm" variant="outline" onClick={() => { setError(null); setAttempt((value) => value + 1); }}>Retry</Button>
  </Card>;

  return (
    <Card className="mt-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <CardTitle className="mb-0">Hotel today</CardTitle>
        <Link className={buttonVariants({ variant: "outline", size: "sm" })} href="/admin/hotel">Hotel dashboard</Link>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Link href="/admin/hotel/availability#arrivals" className="rounded-xl border border-border p-3 transition-colors hover:bg-soft">
          <span className="block text-sm text-muted-foreground">Check-ins</span><strong className="mt-1 block text-2xl">{data.todaysCheckIns}</strong>
        </Link>
        <Link href="/admin/hotel/availability#departures" className="rounded-xl border border-border p-3 transition-colors hover:bg-soft">
          <span className="block text-sm text-muted-foreground">Check-outs</span><strong className="mt-1 block text-2xl">{data.todaysCheckOuts}</strong>
        </Link>
        <Link href="/admin/hotel/rooms" className="rounded-xl border border-border p-3 transition-colors hover:bg-soft">
          <span className="block text-sm text-muted-foreground">Available rooms</span><strong className="mt-1 block text-2xl">{data.availableRooms} / {data.totalRooms}</strong>
        </Link>
      </div>
    </Card>
  );
}
