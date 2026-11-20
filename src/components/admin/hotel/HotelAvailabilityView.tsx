"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/input";
import { LoadingStatus } from "@/components/ui/loading";
import { Skeleton } from "@/components/ui/skeleton";
import { StateMessage } from "@/components/ui/state-message";
import { useAdminFeedback } from "@/providers/AdminFeedbackProvider";
import { ApiError, humanizeApiError } from "@/lib/api";
import { hotelApi, type HotelArrivalDeparture, type HotelCalendar, type HotelRoom, type HotelRoomBlock, type HotelRoomType } from "@/lib/hotelApi";
import { isValidHotelDateRange } from "@/lib/hotelFormat";
import { todayInRestaurant } from "@/lib/bookingTime";
import { DateRangePicker, formatHotelMoney, HotelBookingStatusBadge, HotelNotice, HotelRoomStatusBadge } from "./HotelShared";

function monthOffset(value: string, offset: number) {
  const [year, month] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1 + offset, 1));
  return date.toISOString().slice(0, 7);
}

function dateLabel(value: string) {
  return value.slice(0, 10);
}

function roomGroups(rooms: HotelRoom[]) {
  const groups = new Map<string, HotelRoom[]>();
  rooms.forEach((room) => {
    const group = groups.get(room.roomType.name) ?? [];
    group.push(room);
    groups.set(room.roomType.name, group);
  });
  return [...groups];
}

async function getAllHotelRooms() {
  const allRooms: HotelRoom[] = [];
  let skip = 0;
  let page: HotelRoom[];
  do {
    page = await hotelApi.getRooms({ skip, take: 100 });
    allRooms.push(...page);
    skip += page.length;
  } while (page.length === 100);
  return allRooms;
}

function ArrivalList({
  title,
  date,
  rows,
  action,
  onAction,
  busyId,
  emptyMessage,
}: {
  title: string;
  date: string;
  rows: HotelArrivalDeparture[];
  action: "check-in" | "check-out";
  onAction: (row: HotelArrivalDeparture, action: "check-in" | "check-out") => void;
  busyId: string | null;
  emptyMessage: string;
}) {
  return (
    <Card id={action === "check-in" ? "arrivals" : "departures"} className="scroll-mt-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div><h2 className="font-medium">{title}</h2><p className="text-sm text-muted-foreground">{date}</p></div>
        <span className="rounded-full bg-soft px-2.5 py-1 text-xs font-medium">{rows.length}</span>
      </div>
      {rows.length === 0 ? <p className="py-5 text-center text-sm text-muted-foreground">{emptyMessage}</p> : (
        <ul className="divide-y divide-border">
          {rows.map((row) => (
            <li key={row.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <Link href={`/admin/hotel/bookings/${row.id}`} className="font-medium text-primary underline">{row.bookingReference}</Link>
                <p className="text-sm">{row.customer.name} · {row.customer.phone}</p>
                <p className="text-xs text-muted-foreground">{row.rooms.map(({ room }) => room.roomNumber).join(", ")} · {row.adults} adults, {row.children} children</p>
              </div>
              <div className="flex items-center gap-2">
                <HotelBookingStatusBadge status={row.status} />
                <Button size="sm" loading={busyId === row.id} disabled={busyId !== null} onClick={() => onAction(row, action)}>{action === "check-in" ? "Check in" : "Check out"}</Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function CalendarView({ month, onMonthChange }: { month: string; onMonthChange: (month: string) => void }) {
  const [calendar, setCalendar] = useState<HotelCalendar | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    hotelApi.getCalendar(month)
      .then((result) => {
        if (!active) return;
        setCalendar(result);
        setError(null);
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setCalendar(null);
        setError(humanizeApiError(cause));
      })
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [attempt, month]);

  if ((!calendar || calendar.month !== month) && loading) return <Card><Skeleton className="h-72" /></Card>;
  if (!calendar) return <StateMessage title="Couldn't load the room calendar" description={error ?? undefined}>
    <Button onClick={() => { setError(null); setLoading(true); setAttempt((value) => value + 1); }}>Retry</Button>
  </StateMessage>;

  const label = new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric", timeZone: "UTC" })
    .format(new Date(`${month}-01T00:00:00Z`));
  return (
    <Card>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="font-medium">Room calendar</h2><p className="text-sm text-muted-foreground">{label}</p></div>
        <div className="flex gap-2">
          <Button type="button" variant="outline" aria-label="Previous month" onClick={() => { setLoading(true); onMonthChange(monthOffset(month, -1)); }}>Previous</Button>
          <Button type="button" variant="outline" onClick={() => {
            const currentMonth = todayInRestaurant().slice(0, 7);
            setLoading(true);
            if (currentMonth === month) setAttempt((value) => value + 1);
            else onMonthChange(currentMonth);
          }}>Today</Button>
          <Button type="button" variant="outline" aria-label="Next month" onClick={() => { setLoading(true); onMonthChange(monthOffset(month, 1)); }}>Next</Button>
        </div>
      </div>
      {error && <HotelNotice error>{error}</HotelNotice>}
      {calendar.rooms.length === 0 ? <p className="py-8 text-center text-sm text-muted-foreground">No hotel rooms have been added.</p> : (
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="min-w-max border-collapse text-center text-xs">
            <thead><tr className="border-b border-border bg-card">
              <th className="sticky left-0 z-10 min-w-36 border-r border-border bg-card px-3 py-2 text-left">Room</th>
              {calendar.dates.map((date) => <th key={date} className="min-w-9 px-1 py-2 font-medium text-muted-foreground">{date.slice(8, 10)}</th>)}
            </tr></thead>
            <tbody>{calendar.rooms.map((room) => <tr key={room.id} className="border-b border-border/70 last:border-0">
              <th className="sticky left-0 z-10 border-r border-border bg-card px-3 py-2 text-left">
                <span className="block font-medium">{room.roomNumber}</span>
                <span className="block font-normal text-muted-foreground">{room.roomType.name}</span>
              </th>
              {room.days.map((day) => {
                const color = day.state === "reserved"
                  ? "bg-primary text-primary-foreground"
                  : day.state === "blocked"
                    ? "bg-danger/15 text-danger"
                    : "bg-success/10 text-success";
                const title = day.state === "reserved"
                  ? `Booked: ${day.reservation?.bookingReference ?? ""}`
                  : day.state === "blocked"
                    ? day.block?.reason || "Blocked / unavailable"
                    : "Free";
                return <td key={day.date} className="p-0.5">
                  {day.reservation
                    ? <Link
                        href={`/admin/hotel/bookings/${day.reservation.id}`}
                        title={title}
                        aria-label={`${dateLabel(day.date)} ${title}`}
                        className={`flex h-7 min-w-8 items-center justify-center rounded ${color} hover:ring-2 hover:ring-primary`}
                      >B</Link>
                    : <span title={title} aria-label={`${dateLabel(day.date)} ${title}`} className={`flex h-7 min-w-8 items-center justify-center rounded ${color}`}>{day.state === "blocked" ? "X" : "·"}</span>}
                </td>;
              })}
            </tr>)}</tbody>
          </table>
        </div>
      )}
      <div className="mt-3 flex flex-wrap gap-4 text-xs text-muted-foreground" aria-label="Calendar legend">
        <span><i className="mr-1 inline-block size-3 rounded bg-success/30" />Free</span>
        <span><i className="mr-1 inline-block size-3 rounded bg-primary" />Booked</span>
        <span><i className="mr-1 inline-block size-3 rounded bg-danger/20" />Blocked</span>
      </div>
    </Card>
  );
}

export function HotelAvailabilityView() {
  const { confirm, notify } = useAdminFeedback();
  const [checkIn, setCheckIn] = useState(todayInRestaurant());
  const [checkOut, setCheckOut] = useState("");
  const [roomTypeId, setRoomTypeId] = useState("");
  const [availableRooms, setAvailableRooms] = useState<HotelRoom[] | null>(null);
  const [roomTypes, setRoomTypes] = useState<HotelRoomType[]>([]);
  const [rooms, setRooms] = useState<HotelRoom[]>([]);
  const [blocks, setBlocks] = useState<HotelRoomBlock[] | null>(null);
  const [blockRoomId, setBlockRoomId] = useState("");
  const [blockStart, setBlockStart] = useState(todayInRestaurant());
  const [blockEnd, setBlockEnd] = useState(todayInRestaurant());
  const [blockReason, setBlockReason] = useState("");
  const [arrivalsDate, setArrivalsDate] = useState(todayInRestaurant());
  const [arrivals, setArrivals] = useState<HotelArrivalDeparture[] | null>(null);
  const [departures, setDepartures] = useState<HotelArrivalDeparture[] | null>(null);
  const [arrivalLoading, setArrivalLoading] = useState(true);
  const [arrivalError, setArrivalError] = useState<string | null>(null);
  const [arrivalRefresh, setArrivalRefresh] = useState(0);
  const [calendarMonth, setCalendarMonth] = useState(todayInRestaurant().slice(0, 7));
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [conflicts, setConflicts] = useState<ApiError["conflictingReservations"]>(undefined);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.all([hotelApi.getRoomTypes(), getAllHotelRooms(), hotelApi.getRoomBlocks()])
      .then(([types, roomRows, blockRows]) => {
        if (!active) return;
        setRoomTypes(types);
        setRooms(roomRows);
        setBlocks(blockRows);
        setError(null);
      })
      .catch((cause: unknown) => active && setError(humanizeApiError(cause)));
    return () => { active = false; };
  }, [attempt]);

  useEffect(() => {
    let active = true;
    Promise.all([hotelApi.getArrivals(arrivalsDate), hotelApi.getDepartures(arrivalsDate)])
      .then(([arrivalRows, departureRows]) => {
        if (!active) return;
        setArrivals(arrivalRows);
        setDepartures(departureRows);
        setArrivalError(null);
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setArrivals(null);
        setDepartures(null);
        setArrivalError(humanizeApiError(cause));
      })
      .finally(() => active && setArrivalLoading(false));
    return () => { active = false; };
  }, [arrivalsDate, arrivalRefresh]);

  const groupedAvailability = useMemo(() => roomGroups(availableRooms ?? []), [availableRooms]);

  async function searchAvailability() {
    if (!isValidHotelDateRange(checkIn, checkOut)) {
      setError("Check-out must be after check-in.");
      return;
    }
    setLoading(true);
    setError(null);
    setNotice(null);
    try {
      setAvailableRooms(await hotelApi.getAvailableRooms(checkIn, checkOut, roomTypeId || undefined));
    } catch (cause) {
      setAvailableRooms(null);
      setError(humanizeApiError(cause));
    } finally {
      setLoading(false);
    }
  }

  async function refreshBlocks() {
    setBlocks(await hotelApi.getRoomBlocks());
  }

  async function createBlock(event: FormEvent) {
    event.preventDefault();
    if (!blockRoomId || !blockStart || !blockEnd || blockEnd < blockStart || busy) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    setConflicts(undefined);
    try {
      await hotelApi.createRoomBlock({
        roomId: blockRoomId,
        startDate: blockStart,
        endDate: blockEnd,
        reason: blockReason.trim() || null,
      });
      await refreshBlocks();
      setBlockReason("");
      setNotice("Room block created.");
    } catch (cause) {
      setError(humanizeApiError(cause));
      setConflicts(cause instanceof ApiError ? cause.conflictingReservations : undefined);
    } finally {
      setBusy(false);
    }
  }

  async function removeBlock(block: HotelRoomBlock) {
    if (!await confirm({
      title: "Remove room block?",
      message: "Remove this room block?",
      confirmLabel: "Remove block",
      variant: "destructive",
    })) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await hotelApi.deleteRoomBlock(block.id);
      await refreshBlocks();
      notify("success", "Room block removed.");
    } catch (cause) {
      notify("error", humanizeApiError(cause));
    } finally {
      setBusy(false);
    }
  }

  async function changeReservationStatus(row: HotelArrivalDeparture, action: "check-in" | "check-out") {
    setBusyId(row.id);
    setArrivalLoading(true);
    setArrivalError(null);
    setError(null);
    setNotice(null);
    try {
      await hotelApi.bookingAction(row.id, action);
      setNotice(`${row.bookingReference} checked ${action === "check-in" ? "in" : "out"}.`);
      setArrivalRefresh((current) => current + 1);
    } catch (cause) {
      setArrivalError(humanizeApiError(cause));
    } finally {
      setBusyId(null);
    }
  }

  const getRoomNumber = (block: HotelRoomBlock) =>
    block.room?.roomNumber ?? rooms.find(({ id }) => id === block.roomId)?.roomNumber ?? "Room";

  if (!blocks && !error) return <Skeleton className="h-72" />;
  if (!blocks) return <StateMessage title="Couldn't load hotel availability" description={error ?? undefined}>
    <Button onClick={() => { setError(null); setAttempt((value) => value + 1); }}>Retry</Button>
  </StateMessage>;

  return (
    <div className="space-y-5">
      {error && <HotelNotice error>{error}</HotelNotice>}
      {notice && <HotelNotice>{notice}</HotelNotice>}
      {conflicts && conflicts.length > 0 && <Card>
        <h3 className="mb-2 font-medium">Room block overlaps existing bookings</h3>
        <ul className="space-y-2 text-sm">{conflicts.map((booking) => <li key={booking.id}>
          <Link className="font-medium text-primary underline" href={`/admin/hotel/bookings/${booking.id}`}>{booking.bookingReference}</Link>
          <span className="ml-2 text-muted-foreground">{dateLabel(booking.checkInDate)} to {dateLabel(booking.checkOutDate)}</span>
        </li>)}</ul>
      </Card>}

      <Card>
        <h2 className="mb-4 font-medium">Find available rooms</h2>
        <div className="grid gap-4 lg:grid-cols-[1fr_16rem_auto] lg:items-end">
          <DateRangePicker checkIn={checkIn} checkOut={checkOut} onCheckInChange={(value) => { setAvailableRooms(null); setCheckIn(value); }} onCheckOutChange={(value) => { setAvailableRooms(null); setCheckOut(value); }} prefix="availability" />
          <Field label="Room type" htmlFor="availability-room-type"><Select id="availability-room-type" value={roomTypeId} onChange={(event) => { setAvailableRooms(null); setRoomTypeId(event.target.value); }}>
            <option value="">All room types</option>{roomTypes.map((type) => <option key={type.id} value={type.id}>{type.name}</option>)}
          </Select></Field>
          <Button disabled={loading || !isValidHotelDateRange(checkIn, checkOut)} loading={loading} onClick={() => void searchAvailability()}>Check dates</Button>
        </div>
        {loading && <LoadingStatus className="mt-4" label="Checking availability" />}
        {availableRooms && (
          <div className="mt-5 space-y-4">
            {availableRooms.length === 0 ? <p className="rounded-lg bg-soft p-4 text-center text-sm text-muted-foreground">No rooms are available for this date range.</p> : groupedAvailability.map(([typeName, typeRooms]) => (
              <section key={typeName} className="rounded-xl border border-border p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-medium">{typeName}</h3>
                  <span className="text-sm text-muted-foreground">{typeRooms.length} available {typeRooms.length === 1 ? "room" : "rooms"}</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[28rem] text-left text-sm">
                    <thead><tr className="border-b border-border text-muted-foreground"><th className="py-2 pr-3">Room</th><th className="py-2 pr-3">Floor</th><th className="py-2 pr-3">Status</th><th className="py-2">Nightly rate</th></tr></thead>
                    <tbody>{typeRooms.map((room) => <tr key={room.id} className="border-b border-border/70 last:border-0">
                      <td className="py-2 pr-3 font-medium">{room.roomNumber}</td><td className="py-2 pr-3">{room.floor ?? "—"}</td><td className="py-2 pr-3"><HotelRoomStatusBadge status={room.status} /></td><td className="py-2">{formatHotelMoney(room.roomType.basePrice)}</td>
                    </tr>)}</tbody>
                  </table>
                </div>
              </section>
            ))}
          </div>
        )}
      </Card>

      <CalendarView month={calendarMonth} onMonthChange={setCalendarMonth} />

      <Card>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><h2 className="font-medium">Arrivals and departures</h2><p className="text-sm text-muted-foreground">Check in confirmed guests and check out current guests.</p></div>
          <Field label="Date" htmlFor="hotel-arrival-date"><Input id="hotel-arrival-date" type="date" value={arrivalsDate} onChange={(event) => { setArrivals(null); setDepartures(null); setArrivalError(null); setArrivalLoading(true); setArrivalsDate(event.target.value); }} /></Field>
        </div>
        {arrivalError && <HotelNotice error>{arrivalError}</HotelNotice>}
        {arrivalLoading && <LoadingStatus className="mt-4" label="Loading arrivals and departures" />}
        {arrivals && departures && <div className="mt-4 grid gap-5 xl:grid-cols-2">
          <ArrivalList title="Arrivals" date={arrivalsDate} rows={arrivals} action="check-in" onAction={(row, action) => void changeReservationStatus(row, action)} busyId={busyId} emptyMessage="No confirmed arrivals for this date." />
          <ArrivalList title="Departures" date={arrivalsDate} rows={departures} action="check-out" onAction={(row, action) => void changeReservationStatus(row, action)} busyId={busyId} emptyMessage="No checked-in departures for this date." />
        </div>}
      </Card>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
        <Card className="overflow-x-auto">
          <h2 className="mb-4 font-medium">Room blocks</h2>
          {blocks.length === 0 ? <p className="py-6 text-center text-sm text-muted-foreground">No active room blocks.</p> : (
            <table className="w-full min-w-[38rem] text-left text-sm">
              <thead><tr className="border-b border-border text-muted-foreground"><th className="py-3 pr-4">Room</th><th className="py-3 pr-4">From</th><th className="py-3 pr-4">Through (inclusive)</th><th className="py-3 pr-4">Reason</th><th className="py-3">Action</th></tr></thead>
              <tbody>{blocks.map((block) => <tr key={block.id} className="border-b border-border/70 last:border-0">
                <td className="py-3 pr-4">{getRoomNumber(block)}</td><td className="py-3 pr-4">{dateLabel(block.startDate)}</td><td className="py-3 pr-4">{dateLabel(block.endDate)}</td><td className="py-3 pr-4">{block.reason || "—"}</td>
                <td className="py-3"><Button size="sm" variant="outline" disabled={busy} onClick={() => void removeBlock(block)}>Delete</Button></td>
              </tr>)}</tbody>
            </table>
          )}
        </Card>
        <Card>
          <form className="space-y-4" onSubmit={(event) => void createBlock(event)}>
            <h2 className="font-medium">Block a room</h2>
            <p className="text-xs text-muted-foreground">Room block changes require owner/admin permission; the backend verifies access.</p>
            <Field label="Room" htmlFor="block-room"><Select id="block-room" required value={blockRoomId} onChange={(event) => setBlockRoomId(event.target.value)}>
              <option value="">Choose room</option>{rooms.map((room) => <option key={room.id} value={room.id}>{room.roomNumber} · {room.roomType.name}</option>)}
            </Select></Field>
            <Field label="Start date" htmlFor="block-start"><Input id="block-start" required type="date" value={blockStart} onChange={(event) => setBlockStart(event.target.value)} /></Field>
            <Field label="End date (inclusive)" htmlFor="block-end"><Input id="block-end" required type="date" min={blockStart} value={blockEnd} onChange={(event) => setBlockEnd(event.target.value)} /></Field>
            <Field label="Reason (optional)" htmlFor="block-reason"><Input id="block-reason" maxLength={255} value={blockReason} onChange={(event) => setBlockReason(event.target.value)} /></Field>
            <Button type="submit" loading={busy} disabled={!blockRoomId || blockEnd < blockStart}>Create block</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
