"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/use-api";
import { api, ApiError } from "@/lib/api";
import { availabilityPath as apiAvailabilityPath } from "@/lib/Tablemap";
import { MIN_MINUTES, fmtDate, isFreeFor, mins, rangeLabel } from "@/lib/threeLib/time";
import type { TableAvailability } from "@/types/legacy-table";
import { TableGrid } from "./TableGrid";
import { TimeRangePicker, type Range } from "./TimeRangePicker";

const PHONE = /^\+?[0-9]{7,15}$/; // same rule as the backend
const EMAIL = /^\S+@\S+\.\S+$/;

type Fields = { first_name: string; last_name: string; phone_number: string; email: string; special_requests: string; guests: string };
type Errors = Partial<Record<keyof Fields, string>>;
type Saved = { reservation_id: number; table: { name: string } };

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

export function BookingForm({ initialDate, minDate }: { initialDate: string; minDate: string }) {
  const router = useRouter();
  const [range, setRange] = useState<Range>({ date: initialDate, from: "15:00", to: "19:00" });
  const [tableId, setTableId] = useState<number | null>(null);
  const [f, setF] = useState<Fields>({ first_name: "", last_name: "", phone_number: "", email: "", special_requests: "", guests: "2" });
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Availability depends on the date and the whole time range. The server works it out.
  const partySize = Number(f.guests);
  const partyOk = Number.isInteger(partySize) && partySize >= 1 && partySize <= 20;
  const availabilityPath = apiAvailabilityPath(range, partyOk ? partySize : undefined);
  const { data: tables, error, loading, reload } = useApi<TableAvailability[]>(availabilityPath);
  const table = tables?.find((t) => t.table_id === tableId && t.available);

  const set = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement>) => setF((p) => ({ ...p, [k]: e.target.value }));

  function validate(): Errors {
    const e: Errors = {};
    if (!f.first_name.trim()) e.first_name = "Enter your first name";
    if (!f.last_name.trim()) e.last_name = "Enter your last name";
    if (!PHONE.test(f.phone_number.trim())) e.phone_number = "Use 7–15 digits, for example +251911000000";
    if (!partyOk) e.guests = "Enter a party size from 1 to 20";
    else if (table && partySize > table.seating_capacity) e.guests = `${table.name} seats up to ${table.seating_capacity}`;
    else if (table?.min_capacity && partySize < table.min_capacity) e.guests = `${table.name} needs at least ${table.min_capacity} guests`;
    if (f.email.trim() && !EMAIL.test(f.email.trim())) e.email = "That email looks incorrect";
    return e;
  }

  async function confirm() {
    if (!table) return;
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;

    if (mins(range.to) < mins(range.from) + MIN_MINUTES) {
      setFormError("Choose an end time at least one hour after the start.");
      return;
    }

    setFormError("");
    setSubmitting(true);
    try {
      // Double check 1: ask the server again right now. The list on screen may be stale
      // if someone else booked while this form was open.
      const fresh = await api<TableAvailability[]>(availabilityPath);
      const current = fresh.find((t) => t.table_id === table.table_id);
      if (!current || !current.available || !isFreeFor(current, range.from, range.to)) {
        setFormError("That table was just taken for those times. Please pick another table or time.");
        setTableId(null);
        reload();
        return;
      }

      // Double check 2: the server checks again when saving and answers 409 on a clash.
      const saved = await api<Saved>("/reservations", {
        method: "POST",
        body: JSON.stringify({
          first_name: f.first_name.trim(),
          last_name: f.last_name.trim(),
          phone_number: f.phone_number.trim(),
          table_id: table.table_id,
          party_size: partySize,
          reservation_date: range.date,
          start_time: range.from,
          end_time: range.to,
          ...(f.email.trim() && { email: f.email.trim() }),
          ...(f.special_requests.trim() && { special_requests: f.special_requests.trim() }),
        }),
      });
      // Next.js keeps this page alive in the background, so clear it for the next booking.
      setF({ first_name: "", last_name: "", phone_number: "", email: "", special_requests: "", guests: "2" });
      setErrors({});
      setTableId(null);
      reload(); // the table you just booked should now show as unavailable
      router.push(`/confirmation?${new URLSearchParams({ ref: String(saved.reservation_id), date: range.date, from: range.from, to: range.to, table: saved.table.name })}`);
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setFormError("Someone booked that table for part of those times. Please pick another table or time.");
        setTableId(null);
        reload();
      } else {
        setFormError(err instanceof Error ? err.message : "Could not book the table. Try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-4">
      <Step n={1} title="When would you like to dine?">
        <TimeRangePicker minDate={minDate} value={range} onChange={(next) => { setRange(next); setTableId(null); setFormError(""); }} />
        <div className="mt-4 max-w-[12rem]">
          <Field label="Guests" htmlFor="guests" error={errors.guests}>
            <Input id="guests" type="number" inputMode="numeric" min={1} max={20} value={f.guests} onChange={set("guests")} aria-invalid={!!errors.guests} />
          </Field>
        </div>
      </Step>

      <Step n={2} title="Choose a table">
        {loading ? (
          <Skeleton className="h-40" />
        ) : error || !tables ? (
          <div role="alert" className="space-y-3">
            <p className="text-sm text-danger">Couldn&apos;t load tables. {error}</p>
            <Button variant="outline" size="sm" onClick={reload}>Try again</Button>
          </div>
        ) : (
          <TableGrid tables={tables} range={range} selectedId={tableId} onSelect={setTableId} />
        )}
      </Step>

      <Step n={3} title="Your details">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="First name" htmlFor="first_name" error={errors.first_name}><Input id="first_name" autoComplete="given-name" value={f.first_name} onChange={set("first_name")} aria-invalid={!!errors.first_name} /></Field>
          <Field label="Last name" htmlFor="last_name" error={errors.last_name}><Input id="last_name" autoComplete="family-name" value={f.last_name} onChange={set("last_name")} aria-invalid={!!errors.last_name} /></Field>
          <Field label="Phone" htmlFor="phone_number" error={errors.phone_number}><Input id="phone_number" type="tel" autoComplete="tel" placeholder="+251911000000" value={f.phone_number} onChange={set("phone_number")} aria-invalid={!!errors.phone_number} /></Field>
          <Field label="Email (optional)" htmlFor="email" error={errors.email}><Input id="email" type="email" autoComplete="email" placeholder="you@example.com" value={f.email} onChange={set("email")} aria-invalid={!!errors.email} /></Field>
        </div>
        <div className="mt-4">
          <Field label="Special requests (optional)" htmlFor="special_requests">
            <Input id="special_requests" placeholder="Allergies, occasion, high chair…" value={f.special_requests} onChange={set("special_requests")} />
          </Field>
        </div>
      </Step>

      <p className="rounded-xl bg-soft px-4 py-3 text-sm text-muted-foreground" aria-live="polite">
        {table ? `${fmtDate(range.date)} · ${rangeLabel(range.from, range.to)} · ${table.name}` : "Choose an available table to continue"}
      </p>

      {formError && <p role="alert" className="rounded-xl bg-danger/15 px-4 py-3 text-sm text-danger">{formError}</p>}

      <Button size="lg" full disabled={!table || submitting} onClick={confirm}>
        {submitting ? "Booking…" : "Confirm reservation"}
      </Button>
    </div>
  );
}