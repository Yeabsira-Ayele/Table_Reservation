import { GUEST_OPTIONS, hex, STATUS_COLORS, STATUS_LABEL, TIME_SLOTS } from '@/lib/tables';
import type { MarkerState } from '@/lib/types';

const label = 'mb-1 block text-[11px] uppercase tracking-[.8px] text-mut';
const field =
  'w-full rounded-lg border border-line bg-field px-2.5 py-2 text-[14px] text-[#e8edf7] outline-none focus:border-sel';

export type Counts = Record<MarkerState, number>;

interface Props {
  date: string;
  time: string;
  guests: number;
  counts: Counts;
  onDate: (v: string) => void;
  onTime: (v: string) => void;
  onGuests: (v: number) => void;
}

const LEGEND: MarkerState[] = ['available', 'selected', 'reserved', 'occupied', 'too_small'];

export default function FilterPanel({ date, time, guests, counts, onDate, onTime, onGuests }: Props) {
  return (
    <aside
      className="absolute left-[13px] top-[13px] z-[4] flex w-[220px] flex-col gap-3.5 overflow-auto rounded-xl border border-[#244464] bg-[rgba(5,19,37,.96)] p-3.5 shadow-[0_12px_28px_#0005] backdrop-blur-md
      max-[900px]:static max-[900px]:grid max-[900px]:w-auto max-[900px]:grid-cols-3 max-[900px]:gap-2 max-[900px]:rounded-none max-[900px]:border-0 max-[900px]:p-2.5 max-[900px]:shadow-none
      max-[520px]:grid-cols-2"
    >
      <div>
        <label className={label} htmlFor="date">
          Date
        </label>
        <input id="date" type="date" className={field} value={date} onChange={(e) => onDate(e.target.value)} />
      </div>
      <div>
        <label className={label} htmlFor="time">
          Time
        </label>
        <select id="time" className={field} value={time} onChange={(e) => onTime(e.target.value)}>
          {TIME_SLOTS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className={label} htmlFor="guests">
          Guests
        </label>
        <select id="guests" className={field} value={guests} onChange={(e) => onGuests(Number(e.target.value))}>
          {GUEST_OPTIONS.map((g) => (
            <option key={g} value={g}>
              {g} {g > 1 ? 'guests' : 'guest'}
            </option>
          ))}
        </select>
      </div>
      <div className="max-[900px]:col-span-full">
        <span className={label}>Availability</span>
        {LEGEND.map((key) => (
          <div key={key} className="flex items-center gap-2 py-[5px]">
            <i
              className="h-3 w-3 rounded-full border border-white/70"
              style={{ backgroundColor: hex(STATUS_COLORS[key]) }}
            />
            {STATUS_LABEL[key]}
            <b className="ml-auto">{counts[key]}</b>
          </div>
        ))}
      </div>
    </aside>
  );
}