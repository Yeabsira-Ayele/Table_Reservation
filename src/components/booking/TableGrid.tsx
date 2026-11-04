import type { TableAvailability } from "@/types/legacy-table";
import { overlaps, rangeLabel } from "@/lib/threeLib/time";
import { TableCard, type TableState } from "./TableCard";
import type { Range } from "./TimeRangePicker";

interface Props {
  tables: TableAvailability[];
  range: Range;
  selectedId: number | null;
  onSelect: (id: number) => void;
}

// For a table that is taken, show the bookings that clash with the chosen time.
function bookedDetail(ranges: { start: string; end: string }[], range: Range) {
  const clashing = ranges.filter((b) => overlaps(range.from, range.to, b.start, b.end));
  return (clashing.length ? clashing : ranges).map((b) => rangeLabel(b.start, b.end)).join(", ");
}

// The server decides which tables are free. This component only shows the result.
export function TableGrid({ tables, range, selectedId, onSelect }: Props) {
  const rows = tables.map((t) => {
    const state: TableState = t.available ? "available" : t.state === "too_small" ? "too_small" : t.status !== "available" ? "offline" : "booked";
    return { t, state };
  });
  const free = rows.filter((r) => r.state === "available").length;

  if (tables.length === 0) {
    return <p className="py-4 text-center text-muted-foreground">No tables are set up yet. Please check back soon.</p>;
  }

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-muted-foreground">
        <span className="flex items-center gap-2"><i className="size-2.5 rounded-full bg-success" />Available</span>
        <span className="flex items-center gap-2"><i className="size-2.5 rounded-full bg-danger" />Unavailable</span>
        <span className="sm:ml-auto" aria-live="polite">{free} of {tables.length} free for {rangeLabel(range.from, range.to)}</span>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {rows.map(({ t, state }) => (
          <TableCard
            key={t.table_id}
            name={t.name}
            seats={t.seating_capacity}
            state={state}
            detail={bookedDetail(t.booked_ranges, range)}
            selected={selectedId === t.table_id}
            onSelect={() => onSelect(t.table_id)}
          />
        ))}
      </div>
    </div>
  );
}
