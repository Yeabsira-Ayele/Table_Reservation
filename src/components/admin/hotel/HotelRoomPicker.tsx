"use client";

import type { HotelRoom } from "@/lib/hotelApi";

export function HotelRoomPicker({
  rooms,
  selectedRoomIds,
  onToggle,
  currentRoomIds = [],
  emptyMessage = "No rooms are available for this stay.",
}: {
  rooms: HotelRoom[];
  selectedRoomIds: string[];
  onToggle: (roomId: string) => void;
  currentRoomIds?: string[];
  emptyMessage?: string;
}) {
  if (!rooms.length) return <p className="rounded-lg bg-soft p-4 text-sm text-muted-foreground">{emptyMessage}</p>;

  return (
    <fieldset className="rounded-lg border border-border p-3">
      <legend className="px-1 text-sm font-medium">Choose one or more rooms</legend>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {rooms.map((room) => {
          const current = currentRoomIds.includes(room.id);
          return (
            <label key={room.id} className="flex items-start gap-2 rounded-lg bg-soft p-3 text-sm">
              <input
                type="checkbox"
                checked={selectedRoomIds.includes(room.id)}
                onChange={() => onToggle(room.id)}
              />
              <span>
                <span className="block font-medium">{room.roomType.name} {room.roomNumber}</span>
                <span className="block text-xs text-muted-foreground">Floor {room.floor ?? "—"} · {room.roomType.basePrice ? `${room.roomType.basePrice} ETB / night` : "Current booking rate"}</span>
                {current && <span className="block text-xs text-muted-foreground">Currently assigned; availability is checked again on save.</span>}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
