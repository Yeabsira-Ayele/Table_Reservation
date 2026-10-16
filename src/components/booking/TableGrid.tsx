import type { TableAvailability } from "@/types/table";
import { t12 } from "@/lib/time";
import { TableCard, type TableState } from "./TableCard";
import type { Range } from "./TimeRangePicker";

interface Props {
  tables: TableAvailability[];
  range: Range;
  selectedId: number | null;
  onSelect: (id: number) => void;
}

// The server decides which tables are free. This component only shows the result.
export function TableGrid({ tables, range, selectedId, onSelect }: Props) {
  const rows = tables.map((t) => {
    const state: TableState = t.available ? "available" : t.status !== "available" ? "offline" : "booked";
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
        <span className="sm:ml-auto" aria-live="polite">{free} of {tables.length} free at {t12(range.from)}</span>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {rows.map(({ t, state }) => (
          <TableCard
            key={t.table_id}
            name={t.name}
            seats={t.seating_capacity}
            state={state}
            detail={t.booked_times.map(t12).join(", ")}
            selected={selectedId === t.table_id}
            onSelect={() => onSelect(t.table_id)}
          />
        ))}
      </div>
    </div>
  );
}
