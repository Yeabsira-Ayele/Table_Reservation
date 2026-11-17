"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, Select } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { StateMessage } from "@/components/ui/state-message";
import { humanizeApiError } from "@/lib/api";
import { hotelApi, type HotelBookingStatus, type HotelReservation, type HotelRoom } from "@/lib/hotelApi";
import { isValidHotelDateRange } from "@/lib/hotelFormat";
import { DateRangePicker, formatHotelMoney, HotelBookingStatusBadge, HotelNotice } from "./HotelShared";

const TAKE = 50;
const STATUSES: HotelBookingStatus[] = ["pending", "confirmed", "checked_in", "checked_out", "cancelled", "no_show"];

function today() {
  return new Date().toISOString().slice(0, 10);
}

export function HotelBookingsView() {
  const [bookings, setBookings] = useState<HotelReservation[] | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [skip, setSkip] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [selected, setSelected] = useState<HotelReservation | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [checkIn, setCheckIn] = useState(today());
  const [checkOut, setCheckOut] = useState("");
  const [availableRooms, setAvailableRooms] = useState<HotelRoom[]>([]);
  const [selectedRoomIds, setSelectedRoomIds] = useState<string[]>([]);
  const [findingRooms, setFindingRooms] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [specialRequests, setSpecialRequests] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setBookings(await hotelApi.getBookings({
        search: search.trim() || undefined,
        status: status ? status as HotelBookingStatus : undefined,
        skip,
        take: TAKE,
      }));
      setError(null);
    } catch (cause) {
      setBookings(null);
      setError(humanizeApiError(cause));
    } finally {
      setLoading(false);
    }
  }, [search, skip, status]);

  useEffect(() => {
    let active = true;
    hotelApi.getBookings({
      search: search.trim() || undefined,
      status: status ? status as HotelBookingStatus : undefined,
      skip,
      take: TAKE,
    }).then((rows) => {
      if (!active) return;
      setBookings(rows);
      setError(null);
    }).catch((cause: unknown) => active && setError(humanizeApiError(cause))).finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [attempt, search, skip, status]);

  function resetCreate() {
    setShowCreate(false);
    setCheckIn(today());
    setCheckOut("");
    setAvailableRooms([]);
    setSelectedRoomIds([]);
    setCustomerName("");
    setCustomerPhone("");
    setCustomerEmail("");
    setAdults(1);
    setChildren(0);
    setSpecialRequests("");
  }

  async function findRooms() {
    if (!isValidHotelDateRange(checkIn, checkOut)) {
      setError("Check-out must be after check-in.");
      return;
    }
    setFindingRooms(true);
    setError(null);
    try {
      setAvailableRooms(await hotelApi.getAvailableRooms(checkIn, checkOut));
      setSelectedRoomIds([]);
    } catch (cause) {
      setError(humanizeApiError(cause));
    } finally {
      setFindingRooms(false);
    }
  }

  async function createBooking(event: FormEvent) {
    event.preventDefault();
    if (!isValidHotelDateRange(checkIn, checkOut) || !selectedRoomIds.length || !customerName.trim() || !customerPhone.trim()) {
      setError("Enter the guest and stay details, then select at least one available room.");
      return;
    }
    setBusyId("create");
    setError(null);
    setNotice(null);
    try {
      await hotelApi.createBooking({
        customer: { name: customerName.trim(), phone: customerPhone.trim(), email: customerEmail.trim() || null },
        checkInDate: checkIn,
        checkOutDate: checkOut,
        adults,
        children,
        roomIds: selectedRoomIds,
        specialRequests: specialRequests.trim() || null,
        status: "pending",
      });
      resetCreate();
      await load();
      setNotice("Booking created.");
    } catch (cause) {
      setError(humanizeApiError(cause));
    } finally {
      setBusyId(null);
    }
  }

  async function runAction(booking: HotelReservation, action: "confirm" | "cancel" | "check-in" | "check-out" | "no-show") {
    if (action === "cancel" && !window.confirm(`Cancel booking ${booking.bookingReference}?`)) return;
    if (action === "no-show" && !window.confirm(`Mark booking ${booking.bookingReference} as no show?`)) return;
    setBusyId(booking.id);
    setError(null);
    setNotice(null);
    try {
      if (action === "no-show") await hotelApi.updateBookingStatus(booking.id, "no_show");
      else await hotelApi.bookingAction(booking.id, action);
      await load();
      setNotice(`Booking ${booking.bookingReference} updated.`);
      if (selected?.id === booking.id) {
        setSelected(await hotelApi.getBooking(booking.id));
      }
    } catch (cause) {
      setError(humanizeApiError(cause));
    } finally {
      setBusyId(null);
    }
  }

  function toggleRoom(roomId: string) {
    setSelectedRoomIds((current) => current.includes(roomId)
      ? current.filter((id) => id !== roomId)
      : [...current, roomId]);
  }

  if (!bookings && loading) return <Skeleton className="h-72" />;
  if (!bookings && error) return <StateMessage title="Couldn't load hotel bookings" description={error}>
    <Button onClick={() => { setLoading(true); setError(null); setAttempt((value) => value + 1); }}>Retry</Button>
  </StateMessage>;

  return (
    <div className="space-y-5">
      {error && <HotelNotice error>{error}</HotelNotice>}
      {notice && <HotelNotice>{notice}</HotelNotice>}
      <Card>
        <div className="flex flex-wrap items-end gap-3">
          <Field label="Search reference, guest or phone" htmlFor="hotel-booking-search"><Input id="hotel-booking-search" value={search} onChange={(event) => { setLoading(true); setSkip(0); setSearch(event.target.value); }} /></Field>
          <Field label="Status" htmlFor="hotel-booking-status"><Select id="hotel-booking-status" value={status} onChange={(event) => { setLoading(true); setSkip(0); setStatus(event.target.value); }}>
            <option value="">All statuses</option>{STATUSES.map((value) => <option key={value} value={value}>{value.replace(/_/g, " ")}</option>)}
          </Select></Field>
          <Button variant="outline" loading={loading} onClick={() => void load()}>Refresh</Button>
          <Button onClick={() => { setError(null); setShowCreate((current) => !current); }}>{showCreate ? "Close form" : "Add booking"}</Button>
        </div>
      </Card>

      {showCreate && (
        <Card>
          <form className="space-y-4" onSubmit={(event) => void createBooking(event)}>
            <h2 className="font-medium">Create booking</h2>
            <DateRangePicker checkIn={checkIn} checkOut={checkOut} onCheckInChange={setCheckIn} onCheckOutChange={setCheckOut} prefix="new-booking" />
            <Button type="button" variant="outline" loading={findingRooms} disabled={!checkIn || !checkOut || checkOut <= checkIn} onClick={() => void findRooms()}>Find available rooms</Button>
            {availableRooms.length > 0 && <fieldset className="rounded-lg border border-border p-3">
              <legend className="px-1 text-sm font-medium">Choose rooms</legend>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {availableRooms.map((room) => <label key={room.id} className="flex items-center gap-2 rounded-lg bg-soft p-2 text-sm">
                  <input type="checkbox" checked={selectedRoomIds.includes(room.id)} onChange={() => toggleRoom(room.id)} />
                  <span>{room.roomNumber} · {room.roomType.name}</span>
                </label>)}
              </div>
            </fieldset>}
            {availableRooms.length === 0 && checkOut > checkIn && <p className="text-sm text-muted-foreground">Find available rooms before saving this booking.</p>}
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Guest name" htmlFor="hotel-customer-name"><Input id="hotel-customer-name" required maxLength={100} value={customerName} onChange={(event) => setCustomerName(event.target.value)} /></Field>
              <Field label="Phone" htmlFor="hotel-customer-phone"><Input id="hotel-customer-phone" required pattern="\+?[0-9]{7,15}" value={customerPhone} onChange={(event) => setCustomerPhone(event.target.value)} /></Field>
              <Field label="Email (optional)" htmlFor="hotel-customer-email"><Input id="hotel-customer-email" type="email" maxLength={100} value={customerEmail} onChange={(event) => setCustomerEmail(event.target.value)} /></Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Adults" htmlFor="hotel-booking-adults"><Input id="hotel-booking-adults" required type="number" min={1} value={adults} onChange={(event) => setAdults(Number(event.target.value))} /></Field>
                <Field label="Children" htmlFor="hotel-booking-children"><Input id="hotel-booking-children" required type="number" min={0} value={children} onChange={(event) => setChildren(Number(event.target.value))} /></Field>
              </div>
            </div>
            <label className="block text-sm"><span className="mb-1 block font-medium">Special requests (optional)</span>
              <textarea maxLength={2000} className="min-h-20 w-full rounded-lg border border-border bg-background px-3 py-2" value={specialRequests} onChange={(event) => setSpecialRequests(event.target.value)} />
            </label>
            <div className="flex gap-2"><Button type="submit" loading={busyId === "create"} disabled={busyId !== null || !selectedRoomIds.length}>Create pending booking</Button><Button type="button" variant="outline" disabled={busyId !== null} onClick={resetCreate}>Cancel</Button></div>
          </form>
        </Card>
      )}

      <Card className="overflow-x-auto">
        {loading && bookings && <p className="mb-3 text-sm text-muted-foreground">Updating bookings…</p>}
        {!bookings || bookings.length === 0 ? <p className="py-8 text-center text-sm text-muted-foreground">{bookings?.length === 0 ? "No bookings match these filters." : "No bookings to show."}</p> : (
          <table className="w-full min-w-[60rem] text-left text-sm">
            <thead><tr className="border-b border-border text-muted-foreground"><th className="py-3 pr-4">Reference</th><th className="py-3 pr-4">Guest</th><th className="py-3 pr-4">Stay</th><th className="py-3 pr-4">Rooms</th><th className="py-3 pr-4">Total</th><th className="py-3 pr-4">Status</th><th className="py-3">Actions</th></tr></thead>
            <tbody>{bookings.map((booking) => <tr key={booking.id} className="border-b border-border/70 last:border-0">
              <td className="py-3 pr-4 font-medium">{booking.bookingReference}</td><td className="py-3 pr-4">{booking.customer.name}<br /><span className="text-xs text-muted-foreground">{booking.customer.phone}</span></td>
              <td className="py-3 pr-4">{booking.checkInDate.slice(0, 10)} – {booking.checkOutDate.slice(0, 10)}</td><td className="py-3 pr-4">{booking.rooms.map(({ room }) => room.roomNumber).join(", ")}</td>
              <td className="py-3 pr-4">{formatHotelMoney(booking.totalAmount)}</td><td className="py-3 pr-4"><HotelBookingStatusBadge status={booking.status} /></td>
              <td className="py-3"><div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline" disabled={busyId !== null} onClick={() => setSelected(booking)}>Details</Button>
                {booking.status === "pending" && <>
                  <Button size="sm" disabled={busyId !== null} onClick={() => void runAction(booking, "confirm")}>Confirm</Button>
                  <Button size="sm" variant="outline" disabled={busyId !== null} onClick={() => void runAction(booking, "cancel")}>Cancel</Button>
                </>}
                {booking.status === "confirmed" && <>
                  <Button size="sm" disabled={busyId !== null} onClick={() => void runAction(booking, "check-in")}>Check in</Button>
                  <Button size="sm" variant="outline" disabled={busyId !== null} onClick={() => void runAction(booking, "cancel")}>Cancel</Button>
                  <Button size="sm" variant="outline" disabled={busyId !== null} onClick={() => void runAction(booking, "no-show")}>No show</Button>
                </>}
                {booking.status === "checked_in" && <Button size="sm" disabled={busyId !== null} onClick={() => void runAction(booking, "check-out")}>Check out</Button>}
              </div></td>
            </tr>)}</tbody>
          </table>
        )}
        <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
          <Button variant="outline" disabled={skip === 0 || loading} onClick={() => { setLoading(true); setSkip((value) => Math.max(0, value - TAKE)); }}>Previous</Button>
          <span className="text-sm text-muted-foreground">{bookings?.length ? `${skip + 1}–${skip + bookings.length}` : "No results"}</span>
          <Button variant="outline" disabled={!bookings || bookings.length < TAKE || loading} onClick={() => { setLoading(true); setSkip((value) => value + TAKE); }}>Next</Button>
        </div>
      </Card>

      <Dialog open={selected !== null} onClose={() => setSelected(null)} title={selected ? `Booking ${selected.bookingReference}` : "Booking details"} description={selected ? `${selected.checkInDate.slice(0, 10)} to ${selected.checkOutDate.slice(0, 10)} · ${selected.adults} adults, ${selected.children} children` : undefined} contentClassName="mt-5 max-h-[65vh] space-y-4 overflow-y-auto">
        {selected && <>
          <div className="flex items-center justify-between gap-3"><span className="font-medium">{selected.customer.name}</span><HotelBookingStatusBadge status={selected.status} /></div>
          <p className="text-sm text-muted-foreground">{selected.customer.phone}{selected.customer.email ? ` · ${selected.customer.email}` : ""}</p>
          <div><h3 className="font-medium">Rooms</h3><ul className="mt-1 list-inside list-disc text-sm">{selected.rooms.map(({ roomId, room, nightlyRate }) => <li key={roomId}>{room.roomNumber} · {room.roomType.name} · {formatHotelMoney(nightlyRate)} / night</li>)}</ul></div>
          <p className="text-sm">Total: <strong>{formatHotelMoney(selected.totalAmount)}</strong></p>
          {selected.specialRequests && <p className="text-sm">Requests: {selected.specialRequests}</p>}
          <div className="flex justify-end"><Button variant="outline" onClick={() => setSelected(null)}>Close</Button></div>
        </>}
      </Dialog>
    </div>
  );
}
