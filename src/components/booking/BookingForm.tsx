"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/input";
import { LoadingStatus } from "@/components/ui/loading";
import { Skeleton } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/use-api";
import { ApiError, humanizeApiError } from "@/lib/api";
import { bookingAvailabilityQuery, getAvailability, type AvailableUnit, type AvailabilityState } from "@/lib/availabilityApi";
import type { OpeningHour } from "@/lib/contentApi";
import { resolveBookingConflicts } from "@/lib/bookingConflicts";
import { saveBookingConfirmation } from "@/lib/bookingConfirmation";
import { MAX_GUESTS, MAX_ITEMS, validateBooking, type BookingErrors, type BookingFields, type BookingMode } from "@/lib/bookingValidation";
import { createBooking } from "@/lib/reservationsApi";
import { useSeatedGuestCounts } from "@/hooks/useSeatedGuestCounts";
import { addDays, fmtDate, mins, rangeLabel, todayInRestaurant, validateBookingTime } from "@/lib/bookingTime";
import type { UnitStates } from "@/hooks/useUnitInteraction";
import { TableGrid } from "./TableGrid";
import { TimeRangePicker, type Range } from "./TimeRangePicker";
import UnifiedLayoutViewer from "@/components/UnifiedLayoutViewer";

const EMPTY_FIELDS: BookingFields = {
  first_name: "",
  last_name: "",
  phone_number: "",
  email: "",
  special_requests: "",
  guests: "1",
};

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <Card className="p-5 sm:p-6">
      <CardTitle className="flex items-center gap-3">
        <span className="grid size-7 place-items-center rounded-full bg-primary font-sans text-sm text-primary-foreground">{n}</span>
        {title}
      </CardTitle>
      {children}
    </Card>
  );
}

function firstOpenDate(hours: OpeningHour[], startDate: string): string {
  const weekdays = new Map(hours.map((day) => [day.day_of_week, day]));
  for (let offset = 0; offset < 90; offset += 1) {
    const date = addDays(startDate, offset);
    const weekday = new Date(`${date}T00:00:00.000Z`).getUTCDay();
    if (weekdays.get(weekday)?.is_closed === false) return date;
  }
  return startDate;
}

function firstOpenRange(day: OpeningHour | undefined, date: string, today: string): Pick<Range, 'from' | 'to'> {
  const now = new Date(Date.now() + 3 * 60 * 60 * 1000);
  const open = day?.open_time ?? "00:00";
  const close = day?.close_time ?? "23:30";
  const earliest = date === today ? now.getUTCHours() * 60 + now.getUTCMinutes() : mins(open);
  const first = Math.max(mins(open), Math.ceil((earliest + 1) / 30) * 30);
  const end = first + 30;
  if (end > mins(close)) return { from: "", to: "" };
  const from = `${String(Math.floor(first / 60)).padStart(2, '0')}:${String(first % 60).padStart(2, '0')}`;
  const to = end <= mins(close)
    ? `${String(Math.floor(end / 60)).padStart(2, '0')}:${String(end % 60).padStart(2, '0')}`
    : '';
  return { from, to };
}

export function BookingForm() {
  const router = useRouter();
  const [today, setToday] = useState("");
  const [range, setRange] = useState<Range>({ date: "", from: "", to: "" });
  const [hours, setHours] = useState<OpeningHour[] | null>(null);
  const [hoursError, setHoursError] = useState<string | null>(null);
  const [mode, setMode] = useState<BookingMode>("SOLO");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [availability, setAvailability] = useState<AvailableUnit[] | null>(null);
  const [availabilityError, setAvailabilityError] = useState<string | null>(null);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [availabilityRetry, setAvailabilityRetry] = useState(0);
  const [fields, setFields] = useState<BookingFields>(EMPTY_FIELDS);
  const [errors, setErrors] = useState<BookingErrors>({});
  const [formError, setFormError] = useState("");
  const [conflictingIds, setConflictingIds] = useState<string[]>([]);
  const [selectionNotice, setSelectionNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [bookingCreated, setBookingCreated] = useState(false);
  const submitLock = useRef(false);
  const partySize = Number(fields.guests);
  const seatedGuests = useSeatedGuestCounts(range.date);
  const partyOk = Number.isInteger(partySize) && partySize >= 1 && partySize <= MAX_GUESTS;
  const queryPartySize = mode === "SOLO" ? partySize : 0;
  const query = useMemo(() => bookingAvailabilityQuery({
    mode,
    partySize: queryPartySize,
    date: range.date,
    start_time: range.from,
    end_time: range.to,
  }), [mode, queryPartySize, range.date, range.from, range.to]);
  const hoursRequest = useApi<OpeningHour[]>("/opening-hours");
  const availableStates = useMemo(() => Object.fromEntries(
    (availability ?? []).map((item) => [item.id, item.state as AvailabilityState]),
  ) as UnitStates, [availability]);
  const selected = useMemo(
    () => (availability ?? []).filter((item) => selectedIds.includes(item.id)),
    [availability, selectedIds],
  );
  const capacity = selected.reduce((total, item) => total + (item.chairCount ?? 1), 0);

  useEffect(() => {
    setToday(todayInRestaurant());
  }, []);

  useEffect(() => {
    if (hoursRequest.data && today) {
      const sorted = [...hoursRequest.data].sort((a, b) => a.day_of_week - b.day_of_week);
      setHours(sorted);
      setRange((current) => {
        const selectedDay = current.date
          ? new Date(`${current.date}T00:00:00.000Z`).getUTCDay()
          : new Date(`${today}T00:00:00.000Z`).getUTCDay();
        const selectedHours = sorted.find((day) => day.day_of_week === selectedDay);
        const date = selectedHours?.is_closed === false && current.date
          ? current.date
          : firstOpenDate(sorted, today);
        const weekday = new Date(`${date}T00:00:00.000Z`).getUTCDay();
        const day = sorted.find((entry) => entry.day_of_week === weekday);
        if (sorted.length > 0 && (!day || day.is_closed)) return { date, from: "", to: "" };
        const initialRange = firstOpenRange(day, date, today);
        return { date, ...initialRange };
      });
      setHoursError(null);
    } else if (hoursRequest.error) {
      setHoursError(hoursRequest.error);
    }
  }, [hoursRequest.data, hoursRequest.error, today]);

  useEffect(() => {
    if (!hours || !query.start_time || !query.end_time) {
      setAvailability(null);
      setAvailabilityLoading(false);
      return;
    }
    let active = true;
    setAvailability(null);
    setAvailabilityError(null);
    setAvailabilityLoading(true);
    getAvailability(query)
      .then((result) => {
        if (!active) return;
        setAvailability(result);
        setAvailabilityError(null);
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setAvailability(null);
        setAvailabilityError(humanizeApiError(cause));
      })
      .finally(() => active && setAvailabilityLoading(false));
    return () => { active = false; };
  }, [availabilityRetry, hours, query]);

  const setField = (key: keyof BookingFields) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setFields((current) => ({ ...current, [key]: event.target.value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  function chooseUnit(id: string) {
    const unit = availability?.find((item) => item.id === id);
    if (availabilityLoading || !unit || unit.state !== "available") return;
    setFormError("");
    setConflictingIds([]);
    setSelectionNotice("");
    if (mode === "SOLO") {
      if (selectedIds.includes(id)) {
        setSelectedIds([]);
      } else if (selectedIds.length > 0) {
        setSelectionNotice("Just me allows one table or seat. Switch to A group to choose more than one.");
      } else {
        setSelectedIds([id]);
      }
      return;
    }
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((value) => value !== id));
    } else if (selectedIds.length >= MAX_ITEMS) {
      setSelectionNotice(`A group can include no more than ${MAX_ITEMS} tables or seats.`);
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  }

  async function confirm() {
    const validation = validateBooking(fields, mode, selectedIds.length, capacity);
    setErrors(validation);
    const timeError = validateBookingTime(range, hours ?? []);
    if (timeError) setFormError(timeError);
    if (Object.keys(validation).length || timeError || submitting || submitLock.current || !availability) return;
    setFormError("");
    submitLock.current = true;
    setSubmitting(true);
    try {
      const fresh = await getAvailability(query);
      setAvailability(fresh);
      setAvailabilityError(null);
      const unavailable = selectedIds.filter((id) => !fresh.some((item) =>
        item.id === id && item.state === "available",
      ));
      if (unavailable.length) {
        setConflictingIds(unavailable);
        setSelectedIds((current) => current.filter((id) => !unavailable.includes(id)));
        const names = unavailable.map((id) => fresh.find((item) => item.id === id)?.name ??
          availability.find((item) => item.id === id)?.name ?? "A selected unit");
        setFormError(`${names.join(", ")} ${names.length === 1 ? "is" : "are"} no longer available. The rest of your selection is unchanged.`);
        return;
      }
      const freshCapacity = selectedIds.reduce((total, id) => {
        const unit = fresh.find((item) => item.id === id);
        return total + (unit?.chairCount ?? 1);
      }, 0);
      if (partySize > freshCapacity) {
        setFormError(`The selected units now seat ${freshCapacity} guests. Choose more units or reduce the party size.`);
        return;
      }
      const currentTimeError = validateBookingTime(range, hours ?? []);
      if (currentTimeError) {
        setFormError(currentTimeError);
        return;
      }

      const saved = await createBooking({
        first_name: fields.first_name.trim(),
        last_name: fields.last_name.trim(),
        phone_number: fields.phone_number.trim(),
        item_ids: selectedIds,
        party_size: partySize,
        mode,
        reservation_date: range.date,
        start_time: range.from,
        end_time: range.to,
        ...(fields.email.trim() ? { email: fields.email.trim() } : {}),
        ...(fields.special_requests.trim() ? { special_requests: fields.special_requests.trim() } : {}),
      });
      try {
        saveBookingConfirmation(saved);
      } catch {
        setBookingCreated(true);
        setFormError(`Your booking was created, but confirmation details could not be saved in this browser. Your booking reference is ${saved.id}.`);
        return;
      }
      setFields(EMPTY_FIELDS);
      setErrors({});
      setSelectedIds([]);
      setBookingCreated(true);
      router.push("/confirmation");
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 409) {
        const result = resolveBookingConflicts(
          selectedIds,
          cause.conflictingItemIds,
          cause.conflictingItems,
          availability ?? [],
        );
        setConflictingIds(result.conflictingIds);
        setSelectedIds(result.retainedIds);
        setFormError(result.message);
        try {
          setAvailability(await getAvailability(query));
          setAvailabilityError(null);
        } catch (refreshError) {
          setAvailabilityError(humanizeApiError(refreshError));
        }
      } else if (cause instanceof ApiError && cause.status === 404) {
        try {
          const fresh = await getAvailability(query);
          setAvailability(fresh);
          const notBookable = selectedIds.filter((id) =>
            !fresh.some((item) => item.id === id && item.state === "available"),
          );
          if (notBookable.length > 0) {
            setConflictingIds(notBookable);
            setSelectedIds((current) => current.filter((id) => !notBookable.includes(id)));
            const names = notBookable.map((id) => availability?.find((item) => item.id === id)?.name ?? "A selected unit");
            setFormError(`${names.join(", ")} ${names.length === 1 ? "is" : "are"} no longer bookable. Review the remaining selection.`);
          } else {
            setFormError("A selected table or seat was not found or is no longer bookable.");
          }
        } catch (refreshError) {
          setAvailabilityError(humanizeApiError(refreshError));
          setFormError("A selected table or seat is no longer bookable. Refresh availability and review your selection.");
        }
      } else {
        setFormError(humanizeApiError(cause));
      }
    } finally {
      submitLock.current = false;
      setSubmitting(false);
    }
  }

  if (!today || (hoursRequest.loading && !hours)) {
    return (
      <div aria-busy="true">
        <LoadingStatus label="Loading booking options" className="mb-3" />
        <Skeleton className="h-80" />
      </div>
    );
  }
  if (hoursError || !hours) return (
    <div role="alert" className="space-y-3 rounded-xl border border-border p-4">
      <p className="text-sm text-danger">Couldn&apos;t load opening hours. {hoursError}</p>
      <Button variant="outline" size="sm" onClick={hoursRequest.reload}>Try again</Button>
    </div>
  );

  const rangeValid = Boolean(range.from && range.to);
  const capacityError = selected.length > 0 && partyOk && partySize > capacity
    ? `The selected units seat ${capacity} guests. Choose more units or reduce the party size.`
    : undefined;
  return (
    <div className="space-y-4">
      <Step n={1} title="Who is this booking for?">
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {(["SOLO", "GROUP"] as const).map((value) => (
            <Button key={value} type="button" variant={mode === value ? undefined : "outline"} aria-pressed={mode === value} onClick={() => {
              if (value === mode) return;
              const incompatible = value === "SOLO" && selectedIds.length > 1;
              setMode(value);
              if (incompatible) {
                setSelectedIds([]);
                setSelectionNotice("Your group selection was cleared because Just me allows one table or seat.");
              } else {
                setSelectionNotice("");
              }
              setFormError("");
            }}>
              {value === "SOLO" ? "Just me" : "A group"}
            </Button>
          ))}
        </div>
        <p className="mt-2 text-sm text-muted-foreground">{mode === "SOLO" ? "Choose exactly one table or seat." : "Choose one or more tables or seats for your group."}</p>
        <div className="mt-4 max-w-[12rem]">
          <Field label="Guests *" htmlFor="guests" error={errors.guests ?? capacityError}>
            <Input id="guests" type="number" inputMode="numeric" min={1} max={MAX_GUESTS} value={fields.guests} onChange={(event) => {
              setField("guests")(event);
              setFormError("");
            }} aria-invalid={Boolean(errors.guests)} required />
          </Field>
        </div>
        {selectionNotice && <p role="status" className="mt-3 text-sm text-warning">{selectionNotice}</p>}
      </Step>

      <Step n={2} title="When would you like to dine?">
        <TimeRangePicker
          minDate={today}
          value={range}
          hours={hours}
          onChange={(next) => {
            setRange(next);
            setSelectedIds([]);
            setFormError("");
            setConflictingIds([]);
          }}
        />
      </Step>

      <Step n={3} title="Choose tables or seats">
        <div className="mt-3 h-72 overflow-hidden rounded-xl border border-border">
          <UnifiedLayoutViewer
            className="h-full"
            interactiveUnits
            unitStates={availableStates}
            selectedUnitIds={selectedIds}
            seatedGuestCounts={seatedGuests.counts}
            emptyStateText="Booking isn't set up yet."
            onUnitClick={chooseUnit}
          />
        </div>
        {seatedGuests.error && (
          <div role="alert" className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm text-danger">
            <span>Couldn&apos;t refresh seated guest positions. {seatedGuests.error}</span>
            <Button type="button" variant="outline" size="sm" onClick={seatedGuests.retry}>Try again</Button>
          </div>
        )}
        <p className="my-3 text-sm text-muted-foreground">Select an available table or individual seat in the floor plan or list. Decor and bar/kitchen counters are not bookable.</p>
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
            <Button variant="outline" size="sm" onClick={() => setAvailabilityRetry((value) => value + 1)}>Try again</Button>
          </div>
        ) : availability ? (
          <TableGrid
            items={availability}
            range={range}
            selectedIds={selectedIds}
            onSelect={chooseUnit}
          />
        ) : <p className="text-sm text-muted-foreground">No availability to show.</p>}
        {conflictingIds.length > 0 && (
          <p role="status" className="mt-3 rounded-lg bg-warning/15 p-2 text-sm">
            The unavailable unit is deselected. Review the remaining selection before confirming.
          </p>
        )}
        {selected.length > 0 && (
          <p role="status" className="mt-3 text-sm">
            Selected capacity: {capacity} {capacity === 1 ? "guest" : "guests"}.
            {capacityError ? ` ${capacityError}` : ` Your party of ${partySize} fits.`}
          </p>
        )}
      </Step>

      <Step n={4} title="Your details">
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="First name *" htmlFor="first_name" error={errors.first_name}><Input id="first_name" autoComplete="given-name" maxLength={50} required value={fields.first_name} onChange={setField("first_name")} aria-invalid={Boolean(errors.first_name)} /></Field>
          <Field label="Last name *" htmlFor="last_name" error={errors.last_name}><Input id="last_name" autoComplete="family-name" maxLength={50} required value={fields.last_name} onChange={setField("last_name")} aria-invalid={Boolean(errors.last_name)} /></Field>
          <Field label="Phone *" htmlFor="phone_number" error={errors.phone_number}><Input id="phone_number" type="tel" autoComplete="tel" placeholder="+251911000000" required value={fields.phone_number} onChange={setField("phone_number")} aria-invalid={Boolean(errors.phone_number)} /></Field>
          <Field label="Email (optional)" htmlFor="email" error={errors.email}><Input id="email" type="email" autoComplete="email" maxLength={100} value={fields.email} onChange={setField("email")} aria-invalid={Boolean(errors.email)} /></Field>
        </div>
        <div className="mt-4">
          <Field label="Special requests (optional)" htmlFor="special_requests" error={errors.special_requests}>
            <textarea id="special_requests" maxLength={500} className="min-h-24 w-full rounded-lg border border-border bg-background px-3 py-2" value={fields.special_requests} onChange={(event) => setFields({ ...fields, special_requests: event.target.value })} />
          </Field>
        </div>
      </Step>

      <p className="rounded-xl bg-soft px-4 py-3 text-sm text-muted-foreground" aria-live="polite">
        {selected.length
          ? `${fmtDate(range.date)} · ${rangeLabel(range.from, range.to)} · ${selected.map((item) => item.name).join(", ")} · Seats ${capacity}`
          : "Choose an available table or seat to continue"}
      </p>
      {formError && <p role="alert" className="rounded-xl bg-danger/15 px-4 py-3 text-sm text-danger">{formError}</p>}
      <Button size="lg" full loading={submitting} disabled={!selectedIds.length || !availability || bookingCreated || !rangeValid || Boolean(capacityError)} onClick={() => void confirm()}>
        {submitting ? "Booking…" : bookingCreated ? "Booking created" : "Confirm reservation"}
      </Button>
    </div>
  );
}
