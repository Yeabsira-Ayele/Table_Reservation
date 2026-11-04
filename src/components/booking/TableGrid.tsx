"use client";

import { overlaps, rangeLabel } from "@/lib/bookingTime";
import type { AvailableUnit } from "@/lib/availabilityApi";
import type { Range } from "./TimeRangePicker";
import { TableCard } from "./TableCard";

export function TableGrid({
  items,
  range,
  selectedIds,
  onSelect,
}: {
  items: AvailableUnit[];
  range: Range;
  selectedIds: string[];
  onSelect: (id: string) => void;
}) {
  if (items.length === 0) {
    return <p className="py-4 text-center text-muted-foreground">No bookable units are published yet.</p>;
  }
  const free = items.filter((item) => item.state === "available").length;
  const tables = items.filter((item) => item.category === "SEATING");
  const seatsByParent = new Map<string, AvailableUnit[]>();
  for (const seat of items.filter((item) => item.category === "SEAT")) {
    const key = seat.parentId ?? "unattached";
    seatsByParent.set(key, [...(seatsByParent.get(key) ?? []), seat]);
  }
  const groups = [
    ...(tables.length ? [{ title: "Tables and sofas", units: tables }] : []),
    ...Array.from(seatsByParent, ([parentId, units]) => ({
      title: units[0]?.parent?.name ?? units[0]?.parentName ?? "Bar / open-kitchen seats",
      units,
      parentId,
    })),
  ];

  function renderCard(item: AvailableUnit) {
    const clashes = item.booked_ranges.filter((booking) => overlaps(range.from, range.to, booking.start, booking.end));
    const detail = (clashes.length ? clashes : item.booked_ranges)
      .map((booking) => rangeLabel(booking.start, booking.end)).join(", ");
    return (
      <TableCard
        key={item.id}
        name={item.name}
        seats={item.chairCount ?? 1}
        state={item.state}
        detail={detail}
        selected={selectedIds.includes(item.id)}
        onSelect={() => onSelect(item.id)}
        kind={item.category === "SEAT" ? "Seat" : "Table or sofa"}
      />
    );
  }

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-muted-foreground">
        <span className="flex items-center gap-2"><i className="size-2.5 rounded-full bg-success" />Available</span>
        <span className="flex items-center gap-2"><i className="size-2.5 rounded-full bg-danger" />Unavailable</span>
        <span className="sm:ml-auto" aria-live="polite">{free} of {items.length} available</span>
      </div>
      <div className="space-y-5">
        {groups.map((group) => (
          <section key={"parentId" in group ? group.parentId : group.title} aria-label={group.title}>
            <h4 className="mb-2 font-medium">{group.title}</h4>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {group.units.map(renderCard)}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
