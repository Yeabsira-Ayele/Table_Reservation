'use client';

import { useEffect, useId, useRef, useState } from 'react';
import type { Range } from '@/components/booking/TimeRangePicker';
import { Field, Input } from '@/components/ui/input';
import { api, ApiError } from '@/lib/api';
import { availabilityPath } from '@/lib/Tablemap';
import { fmtDate, isFreeFor, rangeLabel } from '@/lib/threeLib/time';
import type { TableAvailability } from '@/types/table';

// Same rules as the booking page
const PHONE = /^\+?[0-9]{7,15}$/;
const EMAIL = /^\S+@\S+\.\S+$/;

type Fields = { first_name: string; last_name: string; phone_number: string; email: string; special_requests: string; guests: string };
type Errors = Partial<Record<keyof Fields, string>>;
type Step = 'form' | 'confirm' | 'done' | 'taken';

const EMPTY: Fields = { first_name: '', last_name: '', phone_number: '', email: '', special_requests: '', guests: '2' };

export interface ReserveTable {
  backendId: number;
  name: string;
  capacity: number;
}

interface Props {
  open: boolean;
  table: ReserveTable | null;
  range: Range;
  onClose: () => void;
  /** Called after a booking (or a clash) so the page can reload availability. */
  onBooked: () => void;
}

const primaryBtn =
  'h-11 cursor-pointer rounded-xl bg-primary px-5 font-medium text-primary-foreground transition-opacity ' +
  'hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

const ghostBtn =
  'h-11 cursor-pointer rounded-xl border border-border bg-background px-5 text-foreground transition-colors ' +
  'hover:bg-soft disabled:cursor-not-allowed disabled:opacity-50 ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

function Row({ k, v }: { k: string; v: string }) {
  return (
    <>
      <dt className="text-muted-foreground">{k}</dt>
      <dd className="break-words font-medium">{v}</dd>
    </>
  );
}

export default function ReserveDialog({ open, table, range, onClose, onBooked }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [step, setStep] = useState<Step>('form');
  const [f, setF] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState<number | null>(null);

  // Native <dialog>: focus trap and Esc come from the browser. It lives inside the
  // viewport container, so it also shows in fullscreen.
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      setStep('form');
      setErrors({});
      setFormError('');
      d.showModal();
    }
    if (!open && d.open) d.close();
  }, [open]);

  const set = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setF((p) => ({ ...p, [k]: e.target.value }));

  function validate(): Errors {
    const e: Errors = {};
    if (!f.first_name.trim()) e.first_name = 'Enter your first name';
    if (!f.last_name.trim()) e.last_name = 'Enter your last name';
    if (!PHONE.test(f.phone_number.trim())) e.phone_number = 'Use 7–15 digits, for example +251911000000';
    const n = Number(f.guests);
    if (!Number.isInteger(n) || n < 1 || n > 20) e.guests = 'Enter a party size from 1 to 20';
    else if (table && n > table.capacity) e.guests = `This table seats up to ${table.capacity}`;
    if (f.email.trim() && !EMAIL.test(f.email.trim())) e.email = 'That email looks incorrect';
    return e;
  }

  function toConfirm(e: React.FormEvent) {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length === 0) setStep('confirm');
  }

  async function submit() {
    if (!table) return;
    setSubmitting(true);
    setFormError('');
    try {
      // Check 1: ask the server again right now, the list on screen may be stale.
      const fresh = await api<TableAvailability[]>(availabilityPath(range, Number(f.guests)));
      const current = fresh.find((t) => t.table_id === table.backendId);
      if (!current || !current.available || !isFreeFor(current, range.from, range.to)) {
        setStep('taken');
        onBooked();
        return;
      }

      // Check 2: the server checks again when saving and answers 409 on a clash.
      const saved = await api<{ reservation_id: number }>('/reservations', {
        method: 'POST',
        body: JSON.stringify({
          first_name: f.first_name.trim(),
          last_name: f.last_name.trim(),
          phone_number: f.phone_number.trim(),
          table_id: table.backendId,
          party_size: Number(f.guests),
          reservation_date: range.date,
          start_time: range.from,
          end_time: range.to,
          ...(f.email.trim() && { email: f.email.trim() }),
          ...(f.special_requests.trim() && { special_requests: f.special_requests.trim() }),
        }),
      });
      setReference(saved.reservation_id);
      setF(EMPTY);
      setStep('done');
      onBooked(); // the table turns red in the 3D view
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setStep('taken');
        onBooked();
      } else {
        setFormError(err instanceof Error ? err.message : 'Could not book the table. Try again.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  const when = `${fmtDate(range.date)} · ${rangeLabel(range.from, range.to)}`;

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onCancel={(e) => submitting && e.preventDefault()}
      onClick={(e) => e.target === ref.current && !submitting && onClose()}
      className="m-auto w-[min(94vw,34rem)] rounded-2xl border border-border bg-card p-0 text-foreground backdrop:bg-black/60"
    >
      <div className="max-h-[88dvh] overflow-y-auto p-5 sm:p-6">
        {table && step === 'form' && (
          <>
            <h2 id={titleId} className="font-serif text-xl font-semibold">Reserve {table.name}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{when} · seats up to {table.capacity}</p>

            <form onSubmit={toConfirm} noValidate className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="First name" htmlFor="rd_first" error={errors.first_name}>
                  <Input id="rd_first" autoComplete="given-name" value={f.first_name} onChange={set('first_name')} aria-invalid={!!errors.first_name} />
                </Field>
                <Field label="Last name" htmlFor="rd_last" error={errors.last_name}>
                  <Input id="rd_last" autoComplete="family-name" value={f.last_name} onChange={set('last_name')} aria-invalid={!!errors.last_name} />
                </Field>
                <Field label="Phone" htmlFor="rd_phone" error={errors.phone_number}>
                  <Input id="rd_phone" type="tel" autoComplete="tel" placeholder="+251911000000" value={f.phone_number} onChange={set('phone_number')} aria-invalid={!!errors.phone_number} />
                </Field>
                <Field label="Email (optional)" htmlFor="rd_email" error={errors.email}>
                  <Input id="rd_email" type="email" autoComplete="email" placeholder="you@example.com" value={f.email} onChange={set('email')} aria-invalid={!!errors.email} />
                </Field>
              </div>
              <Field label="Guests" htmlFor="rd_guests" error={errors.guests}>
                <Input id="rd_guests" type="number" inputMode="numeric" min={1} max={20} value={f.guests} onChange={set('guests')} aria-invalid={!!errors.guests} />
              </Field>
              <Field label="Special requests (optional)" htmlFor="rd_notes">
                <Input id="rd_notes" placeholder="Allergies, occasion, high chair…" value={f.special_requests} onChange={set('special_requests')} />
              </Field>

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" className={ghostBtn} onClick={onClose}>Cancel</button>
                <button type="submit" className={primaryBtn}>Continue</button>
              </div>
            </form>
          </>
        )}

        {table && step === 'confirm' && (
          <>
            <h2 id={titleId} className="font-serif text-xl font-semibold">Confirm your reservation?</h2>
            <p className="mt-1 text-sm text-muted-foreground">Please check the details before you confirm.</p>

            <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 rounded-xl bg-soft p-4 text-sm">
              <Row k="Table" v={table.name} />
              <Row k="Date" v={fmtDate(range.date)} />
              <Row k="Time" v={rangeLabel(range.from, range.to)} />
              <Row k="Guests" v={f.guests} />
              <Row k="Name" v={`${f.first_name.trim()} ${f.last_name.trim()}`} />
              <Row k="Phone" v={f.phone_number.trim()} />
              {f.email.trim() && <Row k="Email" v={f.email.trim()} />}
              {f.special_requests.trim() && <Row k="Requests" v={f.special_requests.trim()} />}
            </dl>

            {formError && (
              <p role="alert" className="mt-4 rounded-xl bg-danger/15 px-4 py-3 text-sm text-danger">{formError}</p>
            )}

            <div className="mt-5 flex justify-end gap-3">
              <button type="button" className={ghostBtn} disabled={submitting} onClick={() => setStep('form')}>Go back</button>
              <button type="button" className={primaryBtn} disabled={submitting} onClick={submit}>
                {submitting ? 'Booking…' : 'Confirm reservation'}
              </button>
            </div>
          </>
        )}

        {table && step === 'done' && (
          <div role="status" className="text-center">
            <div aria-hidden className="mx-auto mb-4 grid size-14 place-items-center rounded-full bg-success text-2xl text-on-status">✓</div>
            <h2 id={titleId} className="font-serif text-2xl font-semibold">You&apos;re booked!</h2>
            <p className="mt-1 text-muted-foreground">Keep your reference handy when you arrive.</p>
            <dl className="mx-auto my-6 grid max-w-xs grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-left text-sm">
              {reference !== null && <Row k="Reference" v={`#${reference}`} />}
              <Row k="Table" v={table.name} />
              <Row k="Date" v={fmtDate(range.date)} />
              <Row k="Time" v={rangeLabel(range.from, range.to)} />
            </dl>
            <button type="button" className={`${primaryBtn} w-full`} onClick={onClose}>Done</button>
          </div>
        )}

        {table && step === 'taken' && (
          <div role="alert">
            <h2 id={titleId} className="font-serif text-xl font-semibold">That table was just taken</h2>
            <p className="mt-2 text-muted-foreground">
              Someone booked {table.name} for part of those times. Pick another table or change the time.
            </p>
            <div className="mt-5 flex justify-end">
              <button type="button" className={primaryBtn} onClick={onClose}>Choose another table</button>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}