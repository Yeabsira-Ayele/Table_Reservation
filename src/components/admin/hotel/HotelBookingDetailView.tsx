"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { StateMessage } from "@/components/ui/state-message";
import { humanizeApiError } from "@/lib/api";
import { hotelApi, type HotelGuest, type HotelReservation } from "@/lib/hotelApi";
import { formatHotelMoney, HotelBookingStatusBadge, HotelNotice } from "./HotelShared";
import { HotelBookingForm } from "./HotelBookingForm";

type ConfirmAction = "cancel" | "no_show";

function nightsBetween(checkIn: string, checkOut: string) {
  const start = Date.parse(`${checkIn.slice(0, 10)}T00:00:00Z`);
  const end = Date.parse(`${checkOut.slice(0, 10)}T00:00:00Z`);
  return Number.isFinite(start) && Number.isFinite(end) && end > start ? (end - start) / 86_400_000 : 0;
}

export function HotelBookingDetailView({ id }: { id: string }) {
  const [booking, setBooking] = useState<HotelReservation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null);
  const [guestSearch, setGuestSearch] = useState("");
  const [guestMatches, setGuestMatches] = useState<HotelGuest[]>([]);
  const [searchingGuests, setSearchingGuests] = useState(false);
  const [addingGuestId, setAddingGuestId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setBooking(await hotelApi.getBooking(id));
      setError(null);
    } catch (cause) {
      setBooking(null);
      setError(humanizeApiError(cause));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    let active = true;
    hotelApi.getBooking(id).then((row) => {
      if (!active) return;
      setBooking(row);
      setError(null);
    }).catch((cause: unknown) => active && setError(humanizeApiError(cause)))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [attempt, id]);

  const nights = useMemo(() => booking ? nightsBetween(booking.checkInDate, booking.checkOutDate) : 0, [booking]);
  const guests = booking?.guests ?? [];
  const readOnly = booking ? ["checked_out", "cancelled", "no_show"].includes(booking.status) : true;

  async function runAction(action: "confirm" | "check-in" | "check-out" | ConfirmAction) {
    if (!booking) return;
    if (action === "cancel" || action === "no_show") {
      setConfirmAction(action);
      return;
    }
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      if (action === "confirm" || action === "check-in" || action === "check-out") {
        await hotelApi.bookingAction(booking.id, action);
      }
      await load();
      setNotice("Booking status updated.");
    } catch (cause) {
      setError(humanizeApiError(cause));
    } finally {
      setBusy(false);
    }
  }

  async function confirmStatusChange() {
    if (!booking || !confirmAction) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      if (confirmAction === "cancel") await hotelApi.bookingAction(booking.id, "cancel");
      else await hotelApi.updateBookingStatus(booking.id, "no_show");
      setConfirmAction(null);
      await load();
      setNotice(confirmAction === "cancel" ? "Booking cancelled." : "Booking marked as no-show.");
    } catch (cause) {
      setError(humanizeApiError(cause));
    } finally {
      setBusy(false);
    }
  }

  async function searchGuests(event: FormEvent) {
    event.preventDefault();
    if (!guestSearch.trim()) return;
    setSearchingGuests(true);
    setError(null);
    try {
      const rows = await hotelApi.getGuests({ search: guestSearch.trim(), take: 10 });
      setGuestMatches(rows.filter((guest) => !guests.some(({ guestId }) => guestId === guest.id)));
    } catch (cause) {
      setError(humanizeApiError(cause));
    } finally {
      setSearchingGuests(false);
    }
  }

  async function changeBookingGuests(nextGuests: { guestId: string; isLeadGuest: boolean }[]) {
    if (!booking || readOnly) return;
    setAddingGuestId("saving");
    setError(null);
    setNotice(null);
    try {
      await hotelApi.setBookingGuests(booking.id, nextGuests);
      setBooking(await hotelApi.getBooking(booking.id));
      setGuestMatches([]);
      setGuestSearch("");
      setNotice("Booking guest list updated.");
    } catch (cause) {
      setError(humanizeApiError(cause));
    } finally {
      setAddingGuestId(null);
    }
  }

  async function addGuest(guest: HotelGuest) {
    const current = guests.map(({ guestId, isLeadGuest }) => ({ guestId, isLeadGuest }));
    await changeBookingGuests([
      ...current,
      { guestId: guest.id, isLeadGuest: current.length === 0 },
    ]);
  }

  async function setLeadGuest(guestId: string) {
    await changeBookingGuests(guests.map((guest) => ({
      guestId: guest.guestId,
      isLeadGuest: guest.guestId === guestId,
    })));
  }

  async function removeGuest(guestId: string) {
    if (guests.length <= 1) return;
    const remaining = guests.filter((guest) => guest.guestId !== guestId);
    const hasLead = remaining.some(({ isLeadGuest }) => isLeadGuest);
    if (!hasLead && remaining[0]) {
      remaining[0] = { ...remaining[0], isLeadGuest: true };
    }
    await changeBookingGuests(remaining.map(({ guestId: idValue, isLeadGuest }) => ({ guestId: idValue, isLeadGuest })));
  }

  if (!booking && loading) return <Skeleton className="h-96" />;
  if (!booking) return <StateMessage title="Couldn't load hotel booking" description={error ?? undefined}>
    <Button onClick={() => { setLoading(true); setError(null); setAttempt((value) => value + 1); }}>Retry</Button>
  </StateMessage>;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3"><h2 className="font-serif text-2xl font-semibold">{booking.bookingReference}</h2><HotelBookingStatusBadge status={booking.status} /></div>
          <p className="mt-1 text-sm text-muted-foreground">Created {new Date(booking.createdAt).toLocaleString()}</p>
        </div>
        <Link href="/admin/hotel/bookings" className="inline-flex h-9 items-center rounded-md border border-input px-4 text-sm hover:bg-accent">Back to bookings</Link>
      </div>
      {error && <HotelNotice error>{error}</HotelNotice>}
      {notice && <HotelNotice>{notice}</HotelNotice>}

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-medium">Actions</h3>
          <div className="flex flex-wrap gap-2">
            {booking.status === "pending" && <>
              <Button disabled={busy} onClick={() => void runAction("confirm")}>Confirm</Button>
              <Button variant="outline" disabled={busy} onClick={() => setEditing(true)}>Edit</Button>
              <Button variant="outline" disabled={busy} onClick={() => void runAction("cancel")}>Cancel booking</Button>
            </>}
            {booking.status === "confirmed" && <>
              <Button disabled={busy} onClick={() => void runAction("check-in")}>Check in</Button>
              <Button variant="outline" disabled={busy} onClick={() => setEditing(true)}>Edit</Button>
              <Button variant="outline" disabled={busy} onClick={() => void runAction("cancel")}>Cancel booking</Button>
              <Button variant="outline" disabled={busy} onClick={() => void runAction("no_show")}>Mark no-show</Button>
            </>}
            {booking.status === "checked_in" && <Button disabled={busy} onClick={() => void runAction("check-out")}>Check out</Button>}
            {readOnly && <p className="text-sm text-muted-foreground">This booking is read-only.</p>}
          </div>
        </div>
      </Card>

      {editing && <HotelBookingForm
        booking={booking}
        onCancel={() => setEditing(false)}
        onSaved={(updated) => {
          setBooking(updated);
          setEditing(false);
          setNotice("Booking changes saved.");
          setError(null);
        }}
      />}

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <h3 className="mb-3 font-medium">Guest information</h3>
          <Link className="font-medium text-primary underline" href={`/admin/hotel/guests/${booking.customer.id}`}>{booking.customer.name}</Link>
          <p className="mt-1 text-sm">{booking.customer.phone}</p>
          {booking.customer.email && <p className="text-sm">{booking.customer.email}</p>}
        </Card>
        <Card>
          <h3 className="mb-3 font-medium">Stay information</h3>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div><dt className="text-muted-foreground">Check-in</dt><dd>{booking.checkInDate.slice(0, 10)}</dd></div>
            <div><dt className="text-muted-foreground">Check-out</dt><dd>{booking.checkOutDate.slice(0, 10)}</dd></div>
            <div><dt className="text-muted-foreground">Nights</dt><dd>{nights}</dd></div>
            <div><dt className="text-muted-foreground">Guests</dt><dd>{booking.adults} adults · {booking.children} children</dd></div>
          </dl>
          {booking.specialRequests && <p className="mt-3 border-t border-border pt-3 text-sm"><span className="font-medium">Special requests:</span> {booking.specialRequests}</p>}
        </Card>
      </div>

      <Card className="overflow-x-auto">
        <h3 className="mb-3 font-medium">Rooms</h3>
        <table className="w-full min-w-[36rem] text-left text-sm">
          <thead><tr className="border-b border-border text-muted-foreground"><th className="py-3 pr-4">Room</th><th className="py-3 pr-4">Type</th><th className="py-3 pr-4">Nightly rate</th><th className="py-3 pr-4">Subtotal</th></tr></thead>
          <tbody>{booking.rooms.map(({ roomId, room, nightlyRate }) => <tr key={roomId} className="border-b border-border/70 last:border-0">
            <td className="py-3 pr-4 font-medium">{room.roomNumber}</td><td className="py-3 pr-4">{room.roomType.name}</td><td className="py-3 pr-4">{formatHotelMoney(nightlyRate)}</td><td className="py-3 pr-4">{formatHotelMoney(Number(nightlyRate) * nights)}</td>
          </tr>)}</tbody>
          <tfoot><tr><th colSpan={3} className="py-3 pr-4 text-right">Total</th><th className="py-3 pr-4">{formatHotelMoney(booking.totalAmount)}</th></tr></tfoot>
        </table>
      </Card>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h3 className="font-medium">Guests on this booking</h3><p className="text-sm text-muted-foreground">One guest is marked as the lead guest.</p></div>
        </div>
        {guests.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">No booking guests are assigned.</p> : <ul className="mt-3 divide-y divide-border">
          {guests.map(({ guestId, isLeadGuest, guest }) => <li key={guestId} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div><Link href={`/admin/hotel/guests/${guestId}`} className="font-medium text-primary underline">{guest.name}</Link><p className="text-xs text-muted-foreground">{guest.phone}</p></div>
            <div className="flex items-center gap-2">{isLeadGuest && <span className="rounded-full bg-soft px-2 py-1 text-xs font-medium">Lead guest</span>}
              {!isLeadGuest && !readOnly && <Button size="sm" variant="outline" disabled={addingGuestId !== null} onClick={() => void setLeadGuest(guestId)}>Make lead</Button>}
              {!readOnly && guests.length > 1 && <Button size="sm" variant="outline" disabled={addingGuestId !== null} onClick={() => void removeGuest(guestId)}>Remove</Button>}
            </div>
          </li>)}
        </ul>}
        {!readOnly && <form className="mt-4 flex flex-wrap items-end gap-3 border-t border-border pt-4" onSubmit={(event) => void searchGuests(event)}>
          <Field label="Add guest by name, phone or email" htmlFor="booking-add-guest-search"><Input id="booking-add-guest-search" value={guestSearch} onChange={(event) => setGuestSearch(event.target.value)} /></Field>
          <Button type="submit" variant="outline" loading={searchingGuests}>Search guests</Button>
          {guestMatches.length > 0 && <div className="grid w-full gap-2 sm:grid-cols-2">
            {guestMatches.map((guest) => <div key={guest.id} className="flex items-center justify-between gap-3 rounded-lg border border-border p-3 text-sm">
              <span>{guest.name} · {guest.phone}</span><Button type="button" size="sm" disabled={addingGuestId !== null} onClick={() => void addGuest(guest)}>Add</Button>
            </div>)}
          </div>}
        </form>}
      </Card>

      <Dialog
        open={confirmAction !== null}
        onClose={() => !busy && setConfirmAction(null)}
        title={confirmAction === "cancel" ? "Cancel this booking?" : "Mark this booking as no-show?"}
        description={confirmAction === "cancel"
          ? `Booking ${booking.bookingReference} will be cancelled.`
          : `Booking ${booking.bookingReference} will be marked as a no-show.`}
        contentClassName="mt-6 flex justify-end gap-3"
      >
        <Button type="button" variant="outline" disabled={busy} onClick={() => setConfirmAction(null)}>Keep booking</Button>
        <Button type="button" variant="danger" loading={busy} onClick={() => void confirmStatusChange()}>{confirmAction === "cancel" ? "Cancel booking" : "Mark no-show"}</Button>
      </Dialog>
    </div>
  );
}
