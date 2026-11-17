"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/input";
import { LoadingStatus } from "@/components/ui/loading";
import { Skeleton } from "@/components/ui/skeleton";
import { StateMessage } from "@/components/ui/state-message";
import { useAdminRole } from "@/components/admin/AuthGate";
import { humanizeApiError } from "@/lib/api";
import { hotelApi, type HotelRoom, type HotelRoomBlock } from "@/lib/hotelApi";
import { isValidHotelDateRange } from "@/lib/hotelFormat";
import { DateRangePicker, formatHotelMoney, HotelNotice } from "./HotelShared";

function dateOffset(days: number) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function HotelAvailabilityView() {
  const role = useAdminRole();
  const canManageBlocks = role === "owner" || role === "admin";
  const [checkIn, setCheckIn] = useState(dateOffset(1));
  const [checkOut, setCheckOut] = useState(dateOffset(2));
  const [roomTypeId, setRoomTypeId] = useState("");
  const [availableRooms, setAvailableRooms] = useState<HotelRoom[] | null>(null);
  const [roomTypes, setRoomTypes] = useState<{ id: string; name: string }[]>([]);
  const [rooms, setRooms] = useState<HotelRoom[]>([]);
  const [blocks, setBlocks] = useState<HotelRoomBlock[] | null>(null);
  const [blockRoomId, setBlockRoomId] = useState("");
  const [blockStart, setBlockStart] = useState(dateOffset(1));
  const [blockEnd, setBlockEnd] = useState(dateOffset(1));
  const [blockReason, setBlockReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.all([hotelApi.getRooms({ take: 100 }), hotelApi.getRoomBlocks()])
      .then(([roomRows, blockRows]) => {
        if (!active) return;
        setRoomTypes([...new Map(roomRows.map((room) => [room.roomType.id, { id: room.roomType.id, name: room.roomType.name }])).values()]);
        setRooms(roomRows);
        setBlocks(blockRows);
        setError(null);
      })
      .catch((cause: unknown) => active && setError(humanizeApiError(cause)));
    return () => { active = false; };
  }, [attempt]);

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

  async function createBlock(event: React.FormEvent) {
    event.preventDefault();
    if (!blockRoomId || !blockStart || !blockEnd || blockEnd < blockStart || busy) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await hotelApi.createRoomBlock({
        roomId: blockRoomId,
        startDate: blockStart,
        endDate: blockEnd,
        reason: blockReason.trim() || null,
      });
      setBlocks(await hotelApi.getRoomBlocks());
      setBlockReason("");
      setNotice("Room block created.");
    } catch (cause) {
      setError(humanizeApiError(cause));
    } finally {
      setBusy(false);
    }
  }

  async function removeBlock(block: HotelRoomBlock) {
    if (!window.confirm("Remove this room block?")) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await hotelApi.deleteRoomBlock(block.id);
      setBlocks(await hotelApi.getRoomBlocks());
      setNotice("Room block removed.");
    } catch (cause) {
      setError(humanizeApiError(cause));
    } finally {
      setBusy(false);
    }
  }

  if (!blocks && !error) return <Skeleton className="h-72" />;
  if (!blocks) return <StateMessage title="Couldn't load hotel availability" description={error ?? undefined}>
    <Button onClick={() => { setError(null); setAttempt((value) => value + 1); }}>Retry</Button>
  </StateMessage>;

  return (
    <div className="space-y-5">
      {error && <HotelNotice error>{error}</HotelNotice>}
      {notice && <HotelNotice>{notice}</HotelNotice>}
      <Card>
        <h2 className="mb-4 font-medium">Find available rooms</h2>
        <div className="grid gap-4 md:grid-cols-[1fr_16rem_auto] md:items-end">
          <DateRangePicker checkIn={checkIn} checkOut={checkOut} onCheckInChange={setCheckIn} onCheckOutChange={setCheckOut} prefix="availability" />
          <Field label="Room type" htmlFor="availability-room-type"><Select id="availability-room-type" value={roomTypeId} onChange={(event) => setRoomTypeId(event.target.value)}>
            <option value="">All room types</option>{roomTypes.map((type) => <option key={type.id} value={type.id}>{type.name}</option>)}
          </Select></Field>
          <Button disabled={loading || checkOut <= checkIn} loading={loading} onClick={() => void searchAvailability()}>Check dates</Button>
        </div>
        {loading && <LoadingStatus className="mt-4" label="Checking availability" />}
        {availableRooms && (
          <div className="mt-5">
            {availableRooms.length === 0 ? <p className="rounded-lg bg-soft p-4 text-center text-sm text-muted-foreground">No rooms are available for this date range.</p> : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[36rem] text-left text-sm">
                  <thead><tr className="border-b border-border text-muted-foreground"><th className="py-3 pr-4">Room</th><th className="py-3 pr-4">Room type</th><th className="py-3 pr-4">Floor</th><th className="py-3">Nightly rate</th></tr></thead>
                  <tbody>{availableRooms.map((room) => <tr key={room.id} className="border-b border-border/70 last:border-0">
                    <td className="py-3 pr-4 font-medium">{room.roomNumber}</td><td className="py-3 pr-4">{room.roomType.name}</td><td className="py-3 pr-4">{room.floor ?? "—"}</td><td className="py-3">{formatHotelMoney(room.roomType.basePrice)}</td>
                  </tr>)}</tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </Card>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
        <Card className="overflow-x-auto">
          <h2 className="mb-4 font-medium">Room blocks</h2>
          {blocks.length === 0 ? <p className="py-6 text-center text-sm text-muted-foreground">No active room blocks.</p> : (
            <table className="w-full min-w-[38rem] text-left text-sm">
              <thead><tr className="border-b border-border text-muted-foreground"><th className="py-3 pr-4">Room</th><th className="py-3 pr-4">From</th><th className="py-3 pr-4">Through (inclusive)</th><th className="py-3 pr-4">Reason</th><th className="py-3">Action</th></tr></thead>
              <tbody>{blocks.map((block) => <tr key={block.id} className="border-b border-border/70 last:border-0">
                <td className="py-3 pr-4">{block.room?.roomNumber ?? rooms.find(({ id }) => id === block.roomId)?.roomNumber ?? "Room"}</td><td className="py-3 pr-4">{block.startDate.slice(0, 10)}</td><td className="py-3 pr-4">{block.endDate.slice(0, 10)}</td><td className="py-3 pr-4">{block.reason || "—"}</td>
                <td className="py-3">{canManageBlocks && <Button size="sm" variant="outline" disabled={busy} onClick={() => void removeBlock(block)}>Remove</Button>}</td>
              </tr>)}</tbody>
            </table>
          )}
        </Card>
        {canManageBlocks && <Card>
          <form className="space-y-4" onSubmit={(event) => void createBlock(event)}>
            <h2 className="font-medium">Block a room</h2>
            <Field label="Room" htmlFor="block-room"><Select id="block-room" required value={blockRoomId} onChange={(event) => setBlockRoomId(event.target.value)}>
              <option value="">Choose room</option>{rooms.map((room) => <option key={room.id} value={room.id}>{room.roomNumber} · {room.roomType.name}</option>)}
            </Select></Field>
            <Field label="Start date" htmlFor="block-start"><Input id="block-start" required type="date" value={blockStart} onChange={(event) => setBlockStart(event.target.value)} /></Field>
            <Field label="End date (inclusive)" htmlFor="block-end"><Input id="block-end" required type="date" min={blockStart} value={blockEnd} onChange={(event) => setBlockEnd(event.target.value)} /></Field>
            <Field label="Reason (optional)" htmlFor="block-reason"><Input id="block-reason" maxLength={255} value={blockReason} onChange={(event) => setBlockReason(event.target.value)} /></Field>
            <Button type="submit" loading={busy} disabled={!blockRoomId || blockEnd < blockStart}>Create block</Button>
          </form>
        </Card>}
      </div>
    </div>
  );
}
