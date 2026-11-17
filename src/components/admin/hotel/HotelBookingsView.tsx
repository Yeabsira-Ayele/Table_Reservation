"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { StateMessage } from "@/components/ui/state-message";
import { humanizeApiError } from "@/lib/api";
import { hotelApi, type HotelBookingStatus, type HotelReservation } from "@/lib/hotelApi";
import { formatHotelMoney, HotelBookingStatusBadge, HotelNotice } from "./HotelShared";
import { HotelBookingForm } from "./HotelBookingForm";

const TAKE = 50;
const STATUSES: HotelBookingStatus[] = ["pending", "confirmed", "checked_in", "checked_out", "cancelled", "no_show"];

function nightsBetween(checkIn: string, checkOut: string) {
  const start = Date.parse(`${checkIn.slice(0, 10)}T00:00:00Z`);
  const end = Date.parse(`${checkOut.slice(0, 10)}T00:00:00Z`);
  return Number.isFinite(start) && Number.isFinite(end) && end > start
    ? (end - start) / 86_400_000
    : 0;
}

function roomsLabel(booking: HotelReservation) {
  const groups = new Map<string, string[]>();
  for (const { room } of booking.rooms) {
    const roomNumbers = groups.get(room.roomType.name) ?? [];
    roomNumbers.push(room.roomNumber);
    groups.set(room.roomType.name, roomNumbers);
  }
  return [...groups].map(([type, numbers]) => `${type} ${numbers.join(", ")}`).join(" · ");
}

export function HotelBookingsView() {
  const router = useRouter();
  const [bookings, setBookings] = useState<HotelReservation[] | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [checkInFrom, setCheckInFrom] = useState("");
  const [checkInTo, setCheckInTo] = useState("");
  const [checkOutFrom, setCheckOutFrom] = useState("");
  const [checkOutTo, setCheckOutTo] = useState("");
  const [skip, setSkip] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  useEffect(() => {
    let active = true;
    hotelApi.getBookings({
      search: search.trim() || undefined,
      status: status ? status as HotelBookingStatus : undefined,
      checkInFrom: checkInFrom || undefined,
      checkInTo: checkInTo || undefined,
      checkOutFrom: checkOutFrom || undefined,
      checkOutTo: checkOutTo || undefined,
      skip,
      take: TAKE,
    }).then((rows) => {
      if (!active) return;
      setBookings(rows);
      setError(null);
    }).catch((cause: unknown) => active && setError(humanizeApiError(cause)))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [attempt, checkInFrom, checkInTo, checkOutFrom, checkOutTo, search, skip, status]);

  function applyFilters(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setSkip(0);
    setAttempt((value) => value + 1);
  }

  function reload() {
    setLoading(true);
    setError(null);
    setAttempt((value) => value + 1);
  }

  if (!bookings && loading) return <Skeleton className="h-72" />;
  if (!bookings && error) return <StateMessage title="Couldn't load hotel bookings" description={error}>
    <Button onClick={reload}>Retry</Button>
  </StateMessage>;

  return (
    <div className="space-y-5">
      {error && <HotelNotice error>{error}</HotelNotice>}
      {notice && <HotelNotice>{notice}</HotelNotice>}
      <Card>
        <form className="space-y-4" onSubmit={applyFilters}>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(16rem,1fr)_12rem_auto]">
            <Field label="Search reference, guest name, phone or email" htmlFor="hotel-booking-search">
              <Input id="hotel-booking-search" value={search} onChange={(event) => setSearch(event.target.value)} />
            </Field>
            <Field label="Status" htmlFor="hotel-booking-status"><Select id="hotel-booking-status" value={status} onChange={(event) => setStatus(event.target.value)}>
              <option value="">All statuses</option>{STATUSES.map((value) => <option key={value} value={value}>{value.replace(/_/g, " ")}</option>)}
            </Select></Field>
            <div className="flex items-end gap-2"><Button type="submit" loading={loading}>Apply filters</Button><Button type="button" variant="outline" onClick={() => setShowCreate((current) => !current)}>{showCreate ? "Close form" : "Add booking"}</Button></div>
          </div>
          <div className="grid gap-4 border-t border-border pt-3 sm:grid-cols-2">
            <fieldset className="grid grid-cols-2 gap-3">
              <legend className="col-span-2 mb-2 text-sm font-medium">Check-in range</legend>
              <Field label="From" htmlFor="hotel-checkin-from"><Input id="hotel-checkin-from" type="date" value={checkInFrom} onChange={(event) => setCheckInFrom(event.target.value)} /></Field>
              <Field label="To" htmlFor="hotel-checkin-to"><Input id="hotel-checkin-to" type="date" min={checkInFrom || undefined} value={checkInTo} onChange={(event) => setCheckInTo(event.target.value)} /></Field>
            </fieldset>
            <fieldset className="grid grid-cols-2 gap-3">
              <legend className="col-span-2 mb-2 text-sm font-medium">Check-out range</legend>
              <Field label="From" htmlFor="hotel-checkout-from"><Input id="hotel-checkout-from" type="date" value={checkOutFrom} onChange={(event) => setCheckOutFrom(event.target.value)} /></Field>
              <Field label="To" htmlFor="hotel-checkout-to"><Input id="hotel-checkout-to" type="date" min={checkOutFrom || undefined} value={checkOutTo} onChange={(event) => setCheckOutTo(event.target.value)} /></Field>
            </fieldset>
          </div>
        </form>
      </Card>

      {showCreate && <HotelBookingForm
        onCancel={() => setShowCreate(false)}
        onSaved={(created) => {
          setShowCreate(false);
          setNotice("Booking created.");
          reload();
          router.push(`/admin/hotel/bookings/${created.id}`);
        }}
      />}

      <Card className="overflow-x-auto">
        {loading && bookings && <p className="mb-3 text-sm text-muted-foreground">Updating bookings…</p>}
        {!bookings || bookings.length === 0 ? <p className="py-8 text-center text-sm text-muted-foreground">{bookings?.length === 0 ? "No bookings match these filters." : "No bookings to show."}</p> : (
          <table className="w-full min-w-[78rem] text-left text-sm">
            <thead><tr className="border-b border-border text-muted-foreground">
              <th className="py-3 pr-4">Booking reference</th><th className="py-3 pr-4">Guest</th><th className="py-3 pr-4">Check-in</th><th className="py-3 pr-4">Check-out</th>
              <th className="py-3 pr-4">Nights</th><th className="py-3 pr-4">Rooms</th><th className="py-3 pr-4">Total</th><th className="py-3 pr-4">Status</th><th className="py-3">Details</th>
            </tr></thead>
            <tbody>{bookings.map((booking) => <tr key={booking.id} className="border-b border-border/70 last:border-0">
              <td className="py-3 pr-4 font-medium">{booking.bookingReference}</td>
              <td className="py-3 pr-4">{booking.customer.name}<br /><a className="text-xs text-muted-foreground hover:underline" href={`tel:${booking.customer.phone}`}>{booking.customer.phone}</a></td>
              <td className="py-3 pr-4">{booking.checkInDate.slice(0, 10)}</td><td className="py-3 pr-4">{booking.checkOutDate.slice(0, 10)}</td>
              <td className="py-3 pr-4">{nightsBetween(booking.checkInDate, booking.checkOutDate)}</td><td className="py-3 pr-4">{roomsLabel(booking) || "—"}</td>
              <td className="py-3 pr-4">{formatHotelMoney(booking.totalAmount)}</td><td className="py-3 pr-4"><HotelBookingStatusBadge status={booking.status} /></td>
              <td className="py-3"><Link className={buttonVariants({ variant: "outline", size: "sm" })} href={`/admin/hotel/bookings/${booking.id}`}>Open</Link></td>
            </tr>)}</tbody>
          </table>
        )}
        <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
          <Button variant="outline" disabled={skip === 0 || loading} onClick={() => { setLoading(true); setSkip((value) => Math.max(0, value - TAKE)); }}>Previous</Button>
          <span className="text-sm text-muted-foreground">{bookings?.length ? `${skip + 1}–${skip + bookings.length}` : "No results"}</span>
          <Button variant="outline" disabled={!bookings || bookings.length < TAKE || loading} onClick={() => { setLoading(true); setSkip((value) => value + TAKE); }}>Next</Button>
        </div>
      </Card>
    </div>
  );
}
