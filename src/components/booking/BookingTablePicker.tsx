"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { LoadingStatus } from "@/components/ui/loading";
import { Skeleton } from "@/components/ui/skeleton";
import { useSeatedGuestCounts } from "@/hooks/useSeatedGuestCounts";
import { humanizeApiError } from "@/lib/api";
import { SharedRestaurantViewerSlot } from "@/components/SharedRestaurantViewer";
import {
  getAvailability,
  type AvailabilityQuery,
  type AvailabilityState,
  type AvailableUnit,
} from "@/lib/availabilityApi";
import type { Range } from "./TimeRangePicker";
import type { UnitStates } from "@/hooks/useUnitInteraction";
import { TableGrid } from "./TableGrid";

interface BookingTablePickerProps {
  query: AvailabilityQuery;
  range: Range;
  availability: AvailableUnit[] | null;
  externalError: string | null;
  selectedIds: string[];
  selectionNotice: string;
  conflictingIds: string[];
  capacity: number;
  partySize: number;
  capacityError?: string;
  onAvailabilityChange: (availability: AvailableUnit[] | null) => void;
  onAvailabilityErrorChange: (error: string | null) => void;
  onSelect: (id: string) => void;
}

export function BookingTablePicker({
  query,
  range,
  availability,
  externalError,
  selectedIds,
  selectionNotice,
  conflictingIds,
  capacity,
  partySize,
  capacityError,
  onAvailabilityChange,
  onAvailabilityErrorChange,
  onSelect,
}: BookingTablePickerProps) {
  const [availabilityRetry, setAvailabilityRetry] = useState(0);
  const [requestStatus, setRequestStatus] = useState<{ key: string; error: string | null } | null>(null);
  const seatedGuests = useSeatedGuestCounts(query.date);
  const availableStates = useMemo(() => Object.fromEntries(
    (availability ?? []).map((item) => [item.id, item.state as AvailabilityState]),
  ) as UnitStates, [availability]);
  const rangeValid = Boolean(query.date && query.start_time && query.end_time);
  const requestKey = JSON.stringify([
    query.date,
    query.start_time,
    query.end_time,
    query.party_size ?? null,
    availabilityRetry,
  ]);
  const currentRequestStatus = requestStatus?.key === requestKey ? requestStatus : null;
  const availabilityLoading = rangeValid && currentRequestStatus === null;
  const availabilityError = rangeValid
    ? currentRequestStatus?.error ?? externalError
    : null;

  useEffect(() => {
    if (!rangeValid) {
      onAvailabilityChange(null);
      onAvailabilityErrorChange(null);
      return;
    }

    let active = true;
    onAvailabilityChange(null);
    onAvailabilityErrorChange(null);
    getAvailability(query)
      .then((result) => {
        if (!active) return;
        onAvailabilityChange(result);
        setRequestStatus({ key: requestKey, error: null });
      })
      .catch((cause: unknown) => {
        if (!active) return;
        onAvailabilityChange(null);
        setRequestStatus({ key: requestKey, error: humanizeApiError(cause) });
      })
    return () => { active = false; };
  }, [availabilityRetry, onAvailabilityChange, onAvailabilityErrorChange, query, rangeValid, requestKey]);

  const selectAvailableUnit = (id: string) => {
    const unit = availability?.find((item) => item.id === id);
    if (availabilityLoading || !unit || unit.state !== "available") return;
    onSelect(id);
  };

  return (
    <Card className="p-5 sm:p-6">
      <CardTitle className="flex items-center gap-3">
        <span className="grid size-7 place-items-center rounded-full bg-primary font-sans text-sm text-primary-foreground">3</span>
        Choose tables or seats
      </CardTitle>
      <div className="mt-4 h-[340px] overflow-hidden rounded-xl border border-border md:h-[420px]">
        <SharedRestaurantViewerSlot
          className="h-full"
          enableViewModes
          interactiveUnits
          unitStates={availableStates}
          availabilityPending={!availability || availabilityLoading}
          selectedUnitIds={selectedIds}
          seatedGuestCounts={seatedGuests.loading ? undefined : seatedGuests.counts}
          emptyStateText="Booking isn't set up yet."
          onUnitClick={selectAvailableUnit}
        />
      </div>
      {seatedGuests.error && (
        <div role="alert" className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm text-danger">
          <span>Couldn&apos;t refresh seated guest positions. {seatedGuests.error}</span>
          <Button type="button" variant="outline" size="sm" onClick={seatedGuests.retry}>Try again</Button>
        </div>
      )}
      <p className="my-3 text-sm text-muted-foreground">
        Select an available table or individual seat in the floor plan or list. Decor and bar/kitchen counters are not bookable.
      </p>
      {!rangeValid ? (
        <p className="py-4 text-center text-sm text-muted-foreground">Choose a date and time during opening hours to see availability.</p>
      ) : availabilityLoading ? (
        <div aria-busy="true">
          <LoadingStatus label="Checking table availability" className="mb-3" />
          <Skeleton className="h-40" />
        </div>
      ) : availabilityError ? (
        <div role="alert" className="space-y-3">
          <p className="text-sm text-danger">Couldn&apos;t load availability. {availabilityError}</p>
          <Button
            type="button"
            variant="outline"
            onClick={() => setAvailabilityRetry((value) => value + 1)}
          >
            Try again
          </Button>
        </div>
      ) : availability ? (
        <TableGrid
          items={availability}
          range={range}
          selectedIds={selectedIds}
          onSelect={selectAvailableUnit}
        />
      ) : (
        <p className="text-sm text-muted-foreground">No availability to show.</p>
      )}
      {selectionNotice && <p role="status" className="mt-3 text-sm text-warning">{selectionNotice}</p>}
      {conflictingIds.length > 0 && (
        <p role="status" className="mt-3 rounded-lg bg-warning/15 p-2 text-sm">
          The unavailable unit is deselected. Review the remaining selection before confirming.
        </p>
      )}
      {selectedIds.length > 0 && (
        <p role="status" className="mt-3 text-sm">
          Selected capacity: {capacity} {capacity === 1 ? "guest" : "guests"}.
          {capacityError ? ` ${capacityError}` : ` Your party of ${partySize} fits.`}
        </p>
      )}
    </Card>
  );
}
