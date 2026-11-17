"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { StateMessage } from "@/components/ui/state-message";
import { humanizeApiError } from "@/lib/api";
import { hotelApi, type HotelGuest } from "@/lib/hotelApi";
import { HotelNotice } from "./HotelShared";

const TAKE = 50;

export function HotelGuestsView() {
  const [guests, setGuests] = useState<HotelGuest[] | null>(null);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [skip, setSkip] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    hotelApi.getGuests({ search: appliedSearch || undefined, skip, take: TAKE })
      .then((rows) => {
        if (!active) return;
        setGuests(rows);
        setError(null);
      })
      .catch((cause: unknown) => active && setError(humanizeApiError(cause)))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [appliedSearch, attempt, skip]);

  function applySearch(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setSkip(0);
    setAppliedSearch(search.trim());
  }

  if (!guests && loading) return <Skeleton className="h-72" />;
  if (!guests && error) return <StateMessage title="Couldn't load hotel guests" description={error}>
    <Button onClick={() => { setError(null); setLoading(true); setAttempt((value) => value + 1); }}>Retry</Button>
  </StateMessage>;

  return (
    <div className="space-y-5">
      {error && <HotelNotice error>{error}</HotelNotice>}
      <Card>
        <form className="flex flex-wrap items-end gap-3" onSubmit={applySearch}>
          <Field label="Search guests by name, phone or email" htmlFor="hotel-guest-search"><Input id="hotel-guest-search" value={search} onChange={(event) => setSearch(event.target.value)} /></Field>
          <Button type="submit" loading={loading}>Search</Button>
        </form>
      </Card>
      <Card className="overflow-x-auto">
        {!guests || guests.length === 0 ? <p className="py-8 text-center text-sm text-muted-foreground">{guests?.length === 0 ? "No guests match this search." : "No hotel guests to show."}</p> : (
          <table className="w-full min-w-[42rem] text-left text-sm">
            <thead><tr className="border-b border-border text-muted-foreground"><th className="py-3 pr-4">Guest</th><th className="py-3 pr-4">Phone</th><th className="py-3 pr-4">Email</th><th className="py-3 pr-4">Hotel stays</th><th className="py-3">Profile</th></tr></thead>
            <tbody>{guests.map((guest) => <tr key={guest.id} className="border-b border-border/70 last:border-0">
              <td className="py-3 pr-4 font-medium">{guest.name}</td><td className="py-3 pr-4">{guest.phone}</td><td className="py-3 pr-4">{guest.email || "—"}</td><td className="py-3 pr-4">{guest.hotelReservationCount}</td>
              <td className="py-3"><Link className={buttonVariants({ variant: "outline", size: "sm" })} href={`/admin/hotel/guests/${guest.id}`}>Open profile</Link></td>
            </tr>)}</tbody>
          </table>
        )}
        {loading && guests && <p className="mt-3 text-sm text-muted-foreground">Updating guest list…</p>}
        <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
          <Button variant="outline" disabled={skip === 0 || loading} onClick={() => { setLoading(true); setSkip((value) => Math.max(0, value - TAKE)); }}>Previous</Button>
          <span className="text-sm text-muted-foreground">{guests?.length ? `${skip + 1}–${skip + guests.length}` : "No results"}</span>
          <Button variant="outline" disabled={!guests || guests.length < TAKE || loading} onClick={() => { setLoading(true); setSkip((value) => value + TAKE); }}>Next</Button>
        </div>
      </Card>
    </div>
  );
}
