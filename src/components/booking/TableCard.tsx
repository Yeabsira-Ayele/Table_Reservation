import clsx from "clsx";
import type { AvailabilityState } from "@/lib/availabilityApi";

export type TableState = AvailabilityState;

interface Props {
  name: string;
  seats: number;
  state: TableState;
  detail?: string; // booked time ranges
  selected: boolean;
  onSelect: () => void;
  kind?: string;
}

export function TableCard({ name, seats, state, detail, selected, onSelect, kind = "Table" }: Props) {
  const free = state === "available";
  return (
    <button
      type="button"
      disabled={!free}
      aria-pressed={free ? selected : undefined}
      aria-label={`${kind} ${name}, ${free ? "available" : state.replace('_', ' ')}`}
      onClick={onSelect}
      className={clsx(
        "rounded-2xl border-2 p-4 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
        free && !selected && "border-border bg-background hover:border-success",
        free && selected && "border-primary bg-soft",
        !free && "cursor-not-allowed border-border bg-soft opacity-70",
      )}
    >
      <span className="block font-semibold">{name}</span>
      <span className={clsx("mt-2 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold", free ? "bg-success/15 text-success" : "bg-danger/15 text-danger")}>
        {free ? "Available" : state.replace("_", " ")}
      </span>
      <span className="mt-2 block text-sm text-muted-foreground">
        {state === "reserved" ? `Reserved ${detail}` : state === "occupied" ? `Occupied ${detail}` : state === "unavailable" ? "Not available for booking" : state === "too_small" ? `Doesn't suit your party · ${seats} seats` : `${seats} ${seats === 1 ? 'seat' : 'seats'}`}
      </span>
    </button>
  );
}
