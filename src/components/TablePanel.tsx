import { hex, STATUS_COLORS, STATUS_LABEL } from '@/lib/threeLib/tables';
import type { TableDef, TableStatus } from '@/lib/types';
import TablePreview from './TablePreview';

// NEW: the guest's contact details (step 3 "Your details")
export interface Details {
  first: string;
  last: string;
  phone: string;
  email: string; // optional
  notes: string; // optional special requests
}
export const emptyDetails: Details = { first: '', last: '', phone: '', email: '', notes: '' };

// NEW: returns what is still missing/invalid, or null when the details are OK.
// Required: first name, last name, phone. Email and special requests are optional.
export function detailsError(d: Details): string | null {
  if (!d.first.trim()) return 'Enter your first name';
  if (!d.last.trim()) return 'Enter your last name';
  if (!/^\+?[0-9][0-9\s-]{6,14}$/.test(d.phone.trim())) return 'Enter a valid phone number';
  if (d.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())) return 'Enter a valid email or leave it empty';
  return null;
}

const input =
  'w-full rounded-lg border border-line bg-field px-2.5 py-[7px] text-[13px] text-foreground outline-none placeholder:text-mut focus:border-primary';

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  autoComplete,
  className = '',
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  autoComplete?: string;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block text-[10px] uppercase tracking-[.8px] text-mut">{label}</span>
      <input type={type} className={input} value={value} placeholder={placeholder} autoComplete={autoComplete} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

interface Props {
  table: TableDef | null;
  status: TableStatus | null;
  message: string;
  onClose: () => void;
  onReserve: () => void;
  details: Details; // NEW
  onDetails: (d: Details) => void; // NEW
}

function Row({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-2 border-b border-border py-[3px] text-[12px]">
      <span className="text-mut">{name}</span>
      <b className="max-w-[130px] break-words text-right font-bold">{children}</b>
    </div>
  );
}

// PREVIOUS: export default function TablePanel({ table, status, message, onClose, onReserve }: Props) {
export default function TablePanel({ table, status, message, onClose, onReserve, details, onDetails }: Props) {
  if (!table || !status) return null;
  // PREVIOUS: const canReserve = status === 'available';
  // CHANGED: the table must be available AND the guest's details must be valid
  const error = status !== 'available' ? 'Choose an available table to continue' : detailsError(details);
  const canReserve = !error;
  const set = (k: keyof Details) => (v: string) => onDetails({ ...details, [k]: v });

  return (
    <section
      aria-live="polite"
      className="absolute right-3.5 top-3.5 z-[5] max-h-[calc(100%-28px)] overflow-auto w-[min(270px,calc(100%-28px))] rounded-xl border border-border bg-card p-3 shadow-[0_12px_32px_#0004] backdrop-blur-lg
      max-[900px]:right-2 max-[900px]:top-2 max-[900px]:w-[min(260px,calc(100%-16px))] max-[520px]:w-[238px] max-[520px]:p-2.5"
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <strong className="font-serif text-[17px] font-semibold text-foreground">Table {table.id}</strong>
        <button
          aria-label="Close table details"
          onClick={onClose}
          className="h-7 w-7 cursor-pointer rounded-[7px] border border-line bg-soft p-0 text-[20px] leading-none text-foreground hover:border-primary"
        >
          ×
        </button>
      </div>

      {/* PREVIOUS: <div className="grid grid-cols-[82px_minmax(0,1fr)] items-center gap-2.5 max-[520px]:grid-cols-[68px_minmax(0,1fr)]"> */}
      {/* CHANGED: the preview is now a wide 3D picture on top, with the details underneath */}
      <div className="flex flex-col gap-2.5">
        <TablePreview table={table} status={status} />
        <div>
          <Row name="Seats">{table.cap} people</Row>
          <Row name="Location">{table.loc}</Row>
          <Row name="Type">{table.type}</Row>
          <Row name="Status">
            <span style={{ color: hex(STATUS_COLORS[status]) }} className="font-semibold">
              {STATUS_LABEL[status]}
            </span>
          </Row>
        </div>
      </div>

      {/* NEW: step 3 — guest details. Required: first name, last name, phone. Optional: email, special requests. */}
      <div className="mt-3 border-t border-border pt-3">
        <div className="mb-2 flex items-center gap-2">
          <span className="grid h-6 w-6 place-items-center rounded-full bg-primary text-[12px] font-bold text-primary-foreground">3</span>
          <strong className="font-serif text-[14px] text-foreground">Your details</strong>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Field label="First name" value={details.first} onChange={set('first')} autoComplete="given-name" />
          <Field label="Last name" value={details.last} onChange={set('last')} autoComplete="family-name" />
          <Field label="Phone" value={details.phone} onChange={set('phone')} type="tel" placeholder="+251911000000" autoComplete="tel" className="col-span-2" />
          <Field label="Email (optional)" value={details.email} onChange={set('email')} type="email" placeholder="you@example.com" autoComplete="email" className="col-span-2" />
          <Field label="Special requests (optional)" value={details.notes} onChange={set('notes')} placeholder="Allergies, occasion, high chair…" className="col-span-2" />
        </div>
      </div>

      {/* NEW: tells the guest what is still missing while the button is disabled */}
      {error && <div className="mt-2.5 rounded-lg bg-soft px-2.5 py-2 text-[12px] text-mut">{error}</div>}

      {/* PREVIOUS: button text was "Reserve table" */}
      <button
        disabled={!canReserve}
        onClick={onReserve}
        className="mt-2.5 w-full cursor-pointer rounded-lg border border-avail bg-avail px-2.5 py-[9px] text-[13px] font-bold text-[#06210f] disabled:cursor-not-allowed disabled:border-border disabled:bg-soft disabled:text-mut"
      >
        Confirm reservation
      </button>
      <div className="mt-1.5 text-[11px] leading-[1.35] text-mut">{message}</div>
    </section>
  );
}