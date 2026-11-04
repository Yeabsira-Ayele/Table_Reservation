'use client';

import { useEffect, useId, useState } from 'react';
import type { Range } from '@/components/booking/TimeRangePicker';
import { api, ApiError } from '@/lib/api';
import { availabilityPath } from '@/lib/Tablemap';
import { fmtDate, isFreeFor, rangeLabel } from '@/lib/threeLib/time';
import type { TableAvailability } from '@/types/legacy-table';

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
  /** Where it is, e.g. the zone name ("Left window"). */
  place?: string;
  /** e.g. "Table for 2". */
  kind?: string;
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
  'h-10 w-full cursor-pointer rounded-lg bg-primary px-4 text-[15px] font-medium text-primary-foreground transition-opacity ' +
  'hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

const ghostBtn =
  'h-10 w-full cursor-pointer rounded-lg border border-border bg-background px-4 text-[15px] text-foreground transition-colors ' +
  'hover:bg-soft disabled:cursor-not-allowed disabled:opacity-50 ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

const inputCls =
  'h-10 w-full rounded-lg border border-border bg-background px-2.5 text-[15px] text-foreground placeholder:text-muted-foreground ' +
  'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent';

// Small field: label above, error below. Text stays at least 14px so it is easy to read.
function F({ label, id, error, children }: { label: string; id: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm text-muted-foreground">{label}</label>
      {children}
      {error && <p id={`${id}-error`} className="text-sm text-danger">{error}</p>}
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <>
      <dt className="text-muted-foreground">{k}</dt>
      <dd className="break-words font-medium">{v}</dd>
    </>
  );
}

export default function ReserveDialog({ open, table, range, onClose, onBooked }: Props) {
  const titleId = useId();
  const [step, setStep] = useState<Step>('form');
  const [f, setF] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState<number | null>(null);

  // Start from the form whenever the panel opens or another table is picked.
  const tableId = table?.backendId;
  useEffect(() => {
    if (!open) return;
    setStep('form');
    setErrors({});
    setFormError('');
  }, [open, tableId]);

  // Esc closes the panel (not while a booking is being sent).
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, submitting, onClose]);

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

  if (!open || !table) return null;

  // Docked panel inside the 3D view: the room stays visible and clickable.
  // Right side on wider screens (left of the view buttons), bottom sheet on phones.
  return (
    <aside
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
      className="absolute inset-x-2 bottom-2 z-30 flex max-h-[85%] flex-col rounded-xl border border-border bg-card/95 text-foreground shadow-2xl backdrop-blur sm:inset-x-auto sm:bottom-auto sm:right-20 sm:top-3 sm:max-h-[calc(100%-1.5rem)] sm:w-[17.5rem]"
    >
      <button
        type="button"
        aria-label="Close"
        disabled={submitting}
        onClick={onClose}
        className="absolute right-2 top-2 z-10 grid size-7 cursor-pointer place-items-center rounded-full border border-border bg-background text-base leading-none hover:bg-soft disabled:opacity-50"
      >
        ×
      </button>
      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        {table && step === 'form' && (
          <>
            {/* Table details first, so the guest knows exactly what they picked */}
            <header className="border-b border-border pb-2 pr-8">
              <h2 id={titleId} className="font-serif text-lg font-semibold leading-tight">{table.name}</h2>
              <p className="text-sm text-muted-foreground">
                Seats up to {table.capacity}{table.kind ? ` · ${table.kind}` : ''}
              </p>
              {table.place && <p className="text-sm text-muted-foreground">Place: {table.place}</p>}
              <p className="mt-1 text-sm font-medium">{when}</p>
            </header>

            <form onSubmit={toConfirm} noValidate className="mt-3 space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <F label="First name" id="rd_first" error={errors.first_name}>
                  <input id="rd_first" className={inputCls} autoComplete="given-name" value={f.first_name} onChange={set('first_name')} aria-invalid={!!errors.first_name} />
                </F>
                <F label="Last name" id="rd_last" error={errors.last_name}>
                  <input id="rd_last" className={inputCls} autoComplete="family-name" value={f.last_name} onChange={set('last_name')} aria-invalid={!!errors.last_name} />
                </F>
              </div>
              <F label="Phone" id="rd_phone" error={errors.phone_number}>
                <input id="rd_phone" type="tel" className={inputCls} autoComplete="tel" placeholder="+251911000000" value={f.phone_number} onChange={set('phone_number')} aria-invalid={!!errors.phone_number} />
              </F>
              <F label="Guests" id="rd_guests" error={errors.guests}>
                <div className="w-24">
                  <input id="rd_guests" type="number" inputMode="numeric" min={1} max={20} className={inputCls} value={f.guests} onChange={set('guests')} aria-invalid={!!errors.guests} />
                </div>
              </F>

              <details className="text-sm">
                <summary className="cursor-pointer select-none text-muted-foreground underline-offset-2 hover:underline">
                  Add email or a note (optional)
                </summary>
                <div className="mt-2 space-y-2.5">
                  <F label="Email" id="rd_email" error={errors.email}>
                    <input id="rd_email" type="email" className={inputCls} autoComplete="email" placeholder="you@example.com" value={f.email} onChange={set('email')} aria-invalid={!!errors.email} />
                  </F>
                  <F label="Special requests" id="rd_notes">
                    <input id="rd_notes" className={inputCls} placeholder="Allergies, occasion…" value={f.special_requests} onChange={set('special_requests')} />
                  </F>
                </div>
              </details>

              <button type="submit" className={primaryBtn}>Continue</button>
            </form>
          </>
        )}

        {table && step === 'confirm' && (
          <>
            <h2 id={titleId} className="pr-8 font-serif text-lg font-semibold leading-tight">Confirm your reservation?</h2>

            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 rounded-lg bg-soft p-3 text-sm">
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
              <p role="alert" className="mt-3 rounded-lg bg-danger/15 px-3 py-2 text-sm text-danger">{formError}</p>
            )}

            <div className="mt-3 space-y-2">
              <button type="button" className={primaryBtn} disabled={submitting} onClick={submit}>
                {submitting ? 'Booking…' : 'Confirm reservation'}
              </button>
              <button type="button" className={ghostBtn} disabled={submitting} onClick={() => setStep('form')}>Go back</button>
            </div>
          </>
        )}

        {table && step === 'done' && (
          <div role="status" className="text-center">
            <div aria-hidden className="mx-auto mb-2 grid size-10 place-items-center rounded-full bg-success text-lg text-on-status">✓</div>
            <h2 id={titleId} className="font-serif text-lg font-semibold">You&apos;re booked!</h2>
            <p className="mt-1 text-sm text-muted-foreground">Keep your reference for arrival.</p>
            <dl className="mx-auto my-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-left text-sm">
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
            <h2 id={titleId} className="pr-8 font-serif text-lg font-semibold leading-tight">That table was just taken</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Someone booked {table.name} for part of those times. Pick another table or change the time.
            </p>
            <div className="mt-3">
              <button type="button" className={primaryBtn} onClick={onClose}>Choose another table</button>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}