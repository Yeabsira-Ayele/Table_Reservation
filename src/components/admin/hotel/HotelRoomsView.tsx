"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, Select } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { StateMessage } from "@/components/ui/state-message";
import { useAdminRole } from "@/components/admin/AuthGate";
import { useAdminFeedback } from "@/providers/AdminFeedbackProvider";
import { ApiError, humanizeApiError } from "@/lib/api";
import { hotelApi, type HotelBookingStatus, type HotelRoom, type HotelRoomStatus, type HotelRoomType } from "@/lib/hotelApi";
import { HotelBookingStatusBadge, HotelNotice, HotelRoomStatusBadge } from "./HotelShared";

const TAKE = 50;

export function HotelRoomsView() {
  const { confirm, notify } = useAdminFeedback();
  const role = useAdminRole();
  const canManageRooms = role === "owner" || role === "admin";
  const [rooms, setRooms] = useState<HotelRoom[] | null>(null);
  const [allSearchResults, setAllSearchResults] = useState<HotelRoom[] | null>(null);
  const [roomTypes, setRoomTypes] = useState<HotelRoomType[]>([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [floorFilter, setFloorFilter] = useState("");
  const [roomTypeFilter, setRoomTypeFilter] = useState("");
  const [search, setSearch] = useState("");
  const [skip, setSkip] = useState(0);
  const [formRoom, setFormRoom] = useState<HotelRoom | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [roomNumber, setRoomNumber] = useState("");
  const [roomTypeId, setRoomTypeId] = useState("");
  const [floor, setFloor] = useState("");
  const [quickStatuses, setQuickStatuses] = useState<Record<string, HotelRoomStatus>>({});
  const [detail, setDetail] = useState<Awaited<ReturnType<typeof hotelApi.getRoom>> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [conflicts, setConflicts] = useState<ApiError["conflictingReservations"]>(undefined);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const load = useCallback(async () => {
    const data = await hotelApi.getRooms({
      status: statusFilter ? statusFilter as HotelRoomStatus : undefined,
      floor: floorFilter === "" ? undefined : Number(floorFilter),
      roomTypeId: roomTypeFilter || undefined,
      skip,
      take: TAKE,
    });
    setRooms(data);
  }, [floorFilter, roomTypeFilter, skip, statusFilter]);

  useEffect(() => {
    if (allSearchResults) return;
    let active = true;
    Promise.all([
      hotelApi.getRooms({
        status: statusFilter ? statusFilter as HotelRoomStatus : undefined,
        floor: floorFilter === "" ? undefined : Number(floorFilter),
        roomTypeId: roomTypeFilter || undefined,
        skip,
        take: TAKE,
      }),
      canManageRooms ? hotelApi.getRoomTypes() : Promise.resolve([]),
    ]).then(([data, types]) => {
      if (!active) return;
      setRooms(data);
      setRoomTypes(types);
      setError(null);
    }).catch((cause: unknown) => active && setError(humanizeApiError(cause)));
    return () => { active = false; };
  }, [allSearchResults, attempt, canManageRooms, floorFilter, roomTypeFilter, skip, statusFilter]);

  function startCreate() {
    setFormOpen(true);
    setFormRoom(null);
    setRoomNumber("");
    setRoomTypeId(roomTypes[0]?.id ?? "");
    setFloor("");
    setError(null);
    setConflicts(undefined);
  }

  function startEdit(room: HotelRoom) {
    setFormOpen(true);
    setFormRoom(room);
    setRoomNumber(room.roomNumber);
    setRoomTypeId(room.roomTypeId);
    setFloor(room.floor === null ? "" : String(room.floor));
    setError(null);
    setConflicts(undefined);
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!roomNumber.trim() || !roomTypeId || busy) return;
    setBusy(true);
    setError(null);
    setConflicts(undefined);
    setNotice(null);
    try {
      const body = { roomNumber: roomNumber.trim(), roomTypeId, floor: floor === "" ? null : Number(floor) };
      if (formRoom) await hotelApi.updateRoom(formRoom.id, body);
      else await hotelApi.createRoom(body);
      setFormRoom(null);
      setFormOpen(false);
      setAllSearchResults(null);
      await load();
      setNotice(formRoom ? "Room updated." : "Room created.");
    } catch (cause) {
      setError(humanizeApiError(cause));
    } finally {
      setBusy(false);
    }
  }

  async function changeStatus(room: HotelRoom, status: HotelRoomStatus) {
    setBusy(true);
    setError(null);
    setConflicts(undefined);
    setNotice(null);
    try {
      await hotelApi.updateRoomStatus(room.id, status);
      setAllSearchResults(null);
      await load();
      setQuickStatuses((current) => ({ ...current, [room.id]: status }));
      setNotice(`Room ${room.roomNumber} status updated.`);
    } catch (cause) {
      setError(humanizeApiError(cause));
      setConflicts(cause instanceof ApiError ? cause.conflictingReservations : undefined);
    } finally {
      setBusy(false);
    }
  }

  async function remove(room: HotelRoom) {
    if (!await confirm({
      title: "Delete room?",
      message: `Delete room ${room.roomNumber}?`,
      confirmLabel: "Delete",
      variant: "destructive",
    })) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await hotelApi.deleteRoom(room.id);
      setAllSearchResults(null);
      await load();
      notify("success", `Room ${room.roomNumber} deleted.`);
    } catch (cause) {
      const message = humanizeApiError(cause);
      notify("error", message.includes("Set it to UNAVAILABLE")
        ? `${message} Use the status control to set this room unavailable instead.`
        : message);
    } finally {
      setBusy(false);
    }
  }

  async function showDetails(room: HotelRoom) {
    setError(null);
    try {
      setDetail(await hotelApi.getRoom(room.id));
    } catch (cause) {
      setError(humanizeApiError(cause));
    }
  }

  async function searchRoomNumbers(event: FormEvent) {
    event.preventDefault();
    const needle = search.trim().toLowerCase();
    if (!needle) {
      setAllSearchResults(null);
      setSkip(0);
      return;
    }
    setBusy(true);
    setError(null);
    setAllSearchResults(null);
    try {
      const allRooms: HotelRoom[] = [];
      let offset = 0;
      let page: HotelRoom[];
      do {
        page = await hotelApi.getRooms({
          status: statusFilter ? statusFilter as HotelRoomStatus : undefined,
          floor: floorFilter === "" ? undefined : Number(floorFilter),
          roomTypeId: roomTypeFilter || undefined,
          skip: offset,
          take: 100,
        });
        allRooms.push(...page);
        offset += page.length;
      } while (page.length === 100);
      setAllSearchResults(allRooms.filter((room) => room.roomNumber.toLowerCase().includes(needle)));
      setSkip(0);
    } catch (cause) {
      setError(humanizeApiError(cause));
    } finally {
      setBusy(false);
    }
  }

  const matchingRooms = allSearchResults ?? (rooms ?? []).filter((room) =>
    room.roomNumber.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const visibleRooms = allSearchResults
    ? allSearchResults.slice(skip, skip + TAKE)
    : matchingRooms;
  const roomTypeOptions = canManageRooms
    ? roomTypes
    : [...new Map((rooms ?? []).map((room) => [room.roomType.id, { id: room.roomType.id, name: room.roomType.name }])).values()];

  if (!rooms && !error) return <Skeleton className="h-72" />;
  if (!rooms) return <StateMessage title="Couldn't load hotel rooms" description={error ?? undefined}>
    <Button onClick={() => { setError(null); setAttempt((value) => value + 1); }}>Retry</Button>
  </StateMessage>;

  return (
    <div className="space-y-5">
      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div><h2 className="font-medium">Hotel rooms</h2><p className="text-sm text-muted-foreground">Manage physical rooms and availability.</p></div>
          {canManageRooms && <Button onClick={startCreate}>Add room</Button>}
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <form className="flex items-end gap-2" onSubmit={(event) => void searchRoomNumbers(event)}>
            <Field label="Search room number" htmlFor="hotel-room-search"><Input id="hotel-room-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="e.g. 204" /></Field>
            <Button type="submit" variant="outline" loading={busy}>Search</Button>
          </form>
          <Field label="Status" htmlFor="hotel-room-status-filter"><Select id="hotel-room-status-filter" value={statusFilter} onChange={(event) => { setAllSearchResults(null); setSkip(0); setStatusFilter(event.target.value); }}>
            <option value="">All statuses</option><option value="AVAILABLE">Available</option><option value="UNAVAILABLE">Unavailable</option><option value="MAINTENANCE">Maintenance</option>
          </Select></Field>
          <Field label="Floor" htmlFor="hotel-room-floor-filter"><Input id="hotel-room-floor-filter" type="number" step={1} value={floorFilter} onChange={(event) => { setAllSearchResults(null); setSkip(0); setFloorFilter(event.target.value); }} placeholder="Any floor" /></Field>
          <Field label="Room type" htmlFor="hotel-room-type-filter"><Select id="hotel-room-type-filter" value={roomTypeFilter} onChange={(event) => { setAllSearchResults(null); setSkip(0); setRoomTypeFilter(event.target.value); }}>
            <option value="">All room types</option>{roomTypeOptions.map((type) => <option key={type.id} value={type.id}>{type.name}</option>)}
          </Select></Field>
        </div>
      </Card>

      {error && <HotelNotice error>{error}</HotelNotice>}
      {notice && <HotelNotice>{notice}</HotelNotice>}
      {conflicts && conflicts.length > 0 && (
        <Card>
          <h3 className="mb-2 font-medium">Conflicting upcoming bookings</h3>
          <ul className="space-y-2 text-sm">
            {conflicts.map((booking) => <li key={booking.id} className="flex flex-wrap justify-between gap-2">
              <span>{booking.bookingReference} · {booking.checkInDate.slice(0, 10)} to {booking.checkOutDate.slice(0, 10)}</span>
              <HotelBookingStatusBadge status={booking.status as HotelBookingStatus} />
            </li>)}
          </ul>
        </Card>
      )}

      <Card className="overflow-x-auto">
        {visibleRooms.length === 0 ? <p className="py-8 text-center text-sm text-muted-foreground">{allSearchResults?.length === 0 || search.trim() ? "No room numbers match your search." : rooms.length === 0 ? "No rooms on this page. Add a hotel room to get started." : "No rooms match these filters."}</p> : (
          <table className="w-full min-w-[54rem] text-left text-sm">
            <thead><tr className="border-b border-border text-muted-foreground">
              <th className="py-3 pr-4">Room number</th><th className="py-3 pr-4">Room type</th><th className="py-3 pr-4">Floor</th><th className="py-3 pr-4">Status</th>{canManageRooms && <th className="py-3 pr-4">Quick status</th>}<th className="py-3">Actions</th>
            </tr></thead>
            <tbody>{visibleRooms.map((room) => (
              <tr key={room.id} className="border-b border-border/70 last:border-0">
                <td className="py-3 pr-4 font-medium">{room.roomNumber}</td><td className="py-3 pr-4">{room.roomType.name}</td><td className="py-3 pr-4">{room.floor ?? "—"}</td>
                <td className="py-3 pr-4"><HotelRoomStatusBadge status={room.status} /></td>
                {canManageRooms && <td className="py-3 pr-4"><div className="flex gap-2">
                  <Select aria-label={`Set status for room ${room.roomNumber}`} className="h-9 min-w-36" value={quickStatuses[room.id] ?? room.status} onChange={(event) => setQuickStatuses((current) => ({ ...current, [room.id]: event.target.value as HotelRoomStatus }))}>
                    <option value="AVAILABLE">Available</option><option value="UNAVAILABLE">Unavailable</option><option value="MAINTENANCE">Maintenance</option>
                  </Select>
                  <Button size="sm" variant="outline" disabled={busy || room.status === (quickStatuses[room.id] ?? room.status)} onClick={() => void changeStatus(room, quickStatuses[room.id] ?? room.status)}>Update</Button>
                </div></td>}
                <td className="py-3"><div className="flex gap-2">
                  <Button size="sm" variant="outline" disabled={busy} onClick={() => void showDetails(room)}>Details</Button>
                  {canManageRooms && <>
                    <Button size="sm" variant="outline" disabled={busy} onClick={() => startEdit(room)}>Edit</Button>
                    <Button size="sm" variant="outline" disabled={busy} onClick={() => void remove(room)}>Delete</Button>
                  </>}
                </div></td>
              </tr>
            ))}</tbody>
          </table>
        )}
        <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
          <Button variant="outline" disabled={skip === 0 || busy} onClick={() => setSkip((value) => Math.max(0, value - TAKE))}>Previous</Button>
          <span className="text-sm text-muted-foreground">{allSearchResults ? (allSearchResults.length ? `${skip + 1}–${Math.min(skip + TAKE, allSearchResults.length)} of ${allSearchResults.length}` : "No results") : rooms.length ? `${skip + 1}–${skip + rooms.length}` : "No results"}</span>
          <Button variant="outline" disabled={busy || (allSearchResults ? skip + TAKE >= allSearchResults.length : rooms.length < TAKE)} onClick={() => setSkip((value) => value + TAKE)}>Next</Button>
        </div>
      </Card>

      {canManageRooms && formOpen && (
        <Card>
          <form className="grid gap-4 sm:grid-cols-2" onSubmit={(event) => void save(event)}>
            <h2 className="font-medium sm:col-span-2">{formRoom ? `Edit room ${formRoom.roomNumber}` : "Add room"}</h2>
            <Field label="Room number" htmlFor="hotel-room-number"><Input id="hotel-room-number" required maxLength={20} value={roomNumber} onChange={(event) => setRoomNumber(event.target.value)} /></Field>
            <Field label="Room type" htmlFor="hotel-room-type"><Select id="hotel-room-type" required value={roomTypeId} onChange={(event) => setRoomTypeId(event.target.value)}>
              <option value="">Choose room type</option>{roomTypes.map((type) => <option key={type.id} value={type.id}>{type.name}</option>)}
            </Select></Field>
            <Field label="Floor (optional)" htmlFor="hotel-room-floor"><Input id="hotel-room-floor" type="number" step={1} value={floor} onChange={(event) => setFloor(event.target.value)} /></Field>
            <div className="flex items-end gap-2">
              <Button type="submit" loading={busy}>{formRoom ? "Save room" : "Create room"}</Button>
              <Button type="button" variant="outline" disabled={busy} onClick={() => { setFormOpen(false); setFormRoom(null); setRoomNumber(""); setRoomTypeId(""); setFloor(""); }}>Cancel</Button>
            </div>
          </form>
        </Card>
      )}

      <Dialog open={detail !== null} onClose={() => setDetail(null)} title={detail ? `Room ${detail.roomNumber}` : "Room details"} description={detail ? `${detail.roomType.name} · Floor ${detail.floor ?? "not specified"}` : undefined} contentClassName="mt-5 max-h-[65vh] space-y-5 overflow-y-auto">
        {detail && <>
          <div><h3 className="font-medium">Room type information</h3><p className="mt-1 text-sm text-muted-foreground">{detail.roomType.maxAdults} adults · {detail.roomType.maxChildren} children</p>
            {detail.roomType.amenities?.length > 0 && <p className="mt-1 text-sm">Amenities: {detail.roomType.amenities.map(({ name }) => name).join(", ")}</p>}
          </div>
          <div><h3 className="mb-2 font-medium">Upcoming reservations</h3>{detail.upcomingReservations.length === 0 ? <p className="text-sm text-muted-foreground">No upcoming reservations.</p> : <ul className="space-y-2">{detail.upcomingReservations.map((reservation) => <li key={reservation.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-2 text-sm">
            <span>{reservation.bookingReference} · {reservation.checkInDate.slice(0, 10)} to {reservation.checkOutDate.slice(0, 10)}</span><HotelBookingStatusBadge status={reservation.status} />
          </li>)}</ul>}</div>
          <div><h3 className="mb-2 font-medium">Active room blocks</h3>{detail.blocks.length === 0 ? <p className="text-sm text-muted-foreground">No active blocks.</p> : <ul className="space-y-2 text-sm">{detail.blocks.map((block) => <li key={block.id} className="rounded-lg border border-border p-2">{block.startDate.slice(0, 10)} to {block.endDate.slice(0, 10)}{block.reason ? ` · ${block.reason}` : ""}</li>)}</ul>}</div>
          <div className="flex justify-end"><Button variant="outline" onClick={() => setDetail(null)}>Close</Button></div>
        </>}
      </Dialog>
    </div>
  );
}
