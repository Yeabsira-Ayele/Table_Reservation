"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useApi } from "@/hooks/use-api";
import { api, ApiError } from "@/lib/api";
import { fmtDate, t12 } from "@/lib/time";
import type { TableAvailability } from "@/types/table";
import { TableGrid } from "./TableGrid";
import { TimeRangePicker, type Range } from "./TimeRangePicker";

const PHONE = /^\+?[0-9]{7,15}$/; // same rule as the backend
const EMAIL = /^\S+@\S+\.\S+$/;

type Fields = { first_name: string; last_name: string; phone_number: string; email: string; special_requests: string };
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
  const [f, setF] = useState<Fields>({ first_name: "", last_name: "", phone_number: "", email: "", special_requests: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Availability depends on the date and start time. The server works it out.
  const { data: tables, error, loading, reload } = useApi<TableAvailability[]>(
    `/tables/availability?date=${range.date}&time=${range.from}`,
  );
  const table = tables?.find((t) => t.table_id === tableId && t.available);

  const set = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement>) => setF((p) => ({ ...p, [k]: e.target.value }));

  function validate(): Errors {
    const e: Errors = {};
    if (!f.first_name.trim()) e.first_name = "Enter your first name";
    if (!f.last_name.trim()) e.last_name = "Enter your last name";
    if (!PHONE.test(f.phone_number.trim())) e.phone_number = "Use 7–15 digits, for example +251911000000";
    if (f.email.trim() && !EMAIL.test(f.email.trim())) e.email = "That email looks incorrect";
    return e;
  }

  async function confirm() {
    if (!table) return;
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;

    setFormError("");
    setSubmitting(true);
    try {
      const saved = await api<Saved>("/reservations", {
        method: "POST",
        body: JSON.stringify({
          first_name: f.first_name.trim(),
          last_name: f.last_name.trim(),
          phone_number: f.phone_number.trim(),
          table_id: table.table_id,
          reservation_date: range.date,
          reservation_time: range.from,
          ...(f.email.trim() && { email: f.email.trim() }),
          ...(f.special_requests.trim() && { special_requests: f.special_requests.trim() }),
        }),
      });
      // Next.js keeps this page alive in the background, so clear it for the next booking.
      setF({ first_name: "", last_name: "", phone_number: "", email: "", special_requests: "" });
      setErrors({});
      setTableId(null);
      reload(); // the table you just booked should now show as unavailable
      router.push(`/confirmation?${new URLSearchParams({ ref: String(saved.reservation_id), date: range.date, time: range.from, table: saved.table.name })}`);
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setFormError("That table was just booked. Please pick another one.");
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
        {table ? `${fmtDate(range.date)} · ${t12(range.from)} · ${table.name}` : "Choose an available table to continue"}
      </p>

      {formError && <p role="alert" className="rounded-xl bg-danger/15 px-4 py-3 text-sm text-danger">{formError}</p>}

      <Button size="lg" full disabled={!table || submitting} onClick={confirm}>
        {submitting ? "Booking…" : "Confirm reservation"}
      </Button>
    </div>
  );
}