'use client';

import clsx from 'clsx';
import { useEffect, useRef, useState } from 'react';
import type { Range } from '@/components/booking/TimeRangePicker';
import { hex, STATUS_COLORS } from '@/lib/threeLib/tables';
import {
  MIN_MINUTES,
  PRESETS,
  addDays,
  fmtDate,
  mins,
  slots,
  t12,
  todayInRestaurant,
} from '@/lib/threeLib/time';

interface Props {
  range: Range;
  onChange: (range: Range) => void;
  freeCount: number;
  totalCount: number;
  loading?: boolean;
}

const select =
  'h-9 w-full rounded-lg border border-border bg-background px-2 text-sm text-foreground ' +
  'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent';

const chip =
  'h-8 cursor-pointer rounded-full border px-3 text-xs font-medium transition-colors ' +
  'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent';

const chipState = (on: boolean) =>
  on
    ? 'border-primary bg-primary text-primary-foreground'
    : 'border-border bg-background text-foreground hover:bg-soft';

export default function AvailabilityControl({ range, onChange, freeCount, totalCount, loading }: Props) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  // Close on outside click / Escape
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const { date, from, to } = range;
  const today = todayInRestaurant();
  const tomorrow = addDays(today, 1);

  // Same rules as the booking page picker
  const latestStart = 22 * 60;
  const fromOptions = slots.filter((s) => mins(s) <= latestStart);
  const toOptions = slots.filter((s) => mins(s) >= mins(from) + MIN_MINUTES);

  function setFrom(next: string) {
    const nextTo =
      mins(to) >= mins(next) + MIN_MINUTES
        ? to
        : (slots.find((s) => mins(s) >= mins(next) + MIN_MINUTES) ?? to);
    onChange({ date, from: next, to: nextTo });
  }

  const dayLabel = date === today ? 'Today' : date === tomorrow ? 'Tomorrow' : fmtDate(date);
  const summary = `${dayLabel}, ${t12(from)} – ${t12(to)}`;

  // Green only when something is free; otherwise show the "booked" color
  const dotColor = hex(freeCount > 0 ? STATUS_COLORS.available : STATUS_COLORS.reserved);

  return (
    // Placement is handled by the wrapper in Viewport.tsx
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-label="Choose date and time"
        onClick={() => setOpen((o) => !o)}
        className="flex h-10 cursor-pointer items-center gap-2 rounded-full border border-border bg-card/90 px-3.5 text-xs font-semibold text-foreground shadow-sm backdrop-blur transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <span
          className={clsx('size-2 shrink-0 rounded-full', loading && 'animate-pulse bg-muted-foreground')}
          style={{ background: loading ? undefined : dotColor }}
        />
        <span className="truncate">{summary}</span>
        <span className="shrink-0 text-muted-foreground">
          · {freeCount}/{totalCount} free
        </span>
        <span aria-hidden className={clsx('ml-1 shrink-0 transition-transform', open && 'rotate-180')}>
          ▾
        </span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Table availability"
          className="absolute left-0 top-full z-20 mt-2 w-80 max-w-[calc(100vw-1.5rem)] rounded-xl border border-border bg-card/95 p-3 text-foreground shadow-lg backdrop-blur"
        >
          {/* Header with close button */}
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-semibold">Select date &amp; time</span>
            <button
              type="button"
              aria-label="Close"
              onClick={() => setOpen(false)}
              className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
            >
              ✕
            </button>
          </div>

          <div className="mb-3 flex gap-1.5">
            <button type="button" className={clsx(chip, chipState(date === today))} onClick={() => onChange({ ...range, date: today })}>
              Today
            </button>
            <button type="button" className={clsx(chip, chipState(date === tomorrow))} onClick={() => onChange({ ...range, date: tomorrow })}>
              Tomorrow
            </button>
            <input
              type="date"
              aria-label="Pick a date"
              min={today}
              value={date}
              onChange={(e) => e.target.value && onChange({ ...range, date: e.target.value })}
              className="h-8 min-w-0 flex-1 rounded-lg border border-border bg-background px-2 text-xs text-foreground focus-visible:outline-2 focus-visible:outline-accent"
            />
          </div>

          <div className="mb-3 grid grid-cols-2 gap-2">
            <label className="text-xs text-muted-foreground">
              From
              <select className={clsx(select, 'mt-1')} value={from} onChange={(e) => setFrom(e.target.value)}>
                {fromOptions.map((s) => (
                  <option key={s} value={s}>{t12(s)}</option>
                ))}
              </select>
            </label>
            <label className="text-xs text-muted-foreground">
              Until
              <select className={clsx(select, 'mt-1')} value={to} onChange={(e) => onChange({ ...range, to: e.target.value })}>
                {toOptions.map((s) => (
                  <option key={s} value={s}>{t12(s)}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="mb-3 flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                aria-pressed={from === p.from && to === p.to}
                title={`${t12(p.from)} – ${t12(p.to)}`}
                className={clsx(chip, chipState(from === p.from && to === p.to))}
                onClick={() => onChange({ date, from: p.from, to: p.to })}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between border-t border-border pt-2 text-xs text-muted-foreground">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full" style={{ background: hex(STATUS_COLORS.available) }} /> Free
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full" style={{ background: hex(STATUS_COLORS.reserved) }} /> Booked
              </span>
            </div>
            <span className="font-semibold text-foreground">
              {freeCount} of {totalCount} free
            </span>
          </div>
        </div>
      )}
    </div>
  );
}