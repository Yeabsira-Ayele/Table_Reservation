"use client";

import clsx from "clsx";
import { Field, Input, Select } from "@/components/ui/input";
import { MIN_MINUTES, PRESETS, mins, slots, t12 } from "@/lib/threeLib/time";

export interface Range {
  date: string;
  from: string;
  to: string;
}

export function TimeRangePicker({ value, onChange, minDate }: { value: Range; onChange: (next: Range) => void; minDate?: string }) {
  const { date, from, to } = value;
  const latestStart = 22 * 60; // last start still leaves room for the minimum stay
  const fromOptions = slots.filter((s) => mins(s) <= latestStart);
  const toOptions = slots.filter((s) => mins(s) >= mins(from) + MIN_MINUTES);

  function setFrom(next: string) {
    const nextTo = mins(to) >= mins(next) + MIN_MINUTES ? to : (slots.find((s) => mins(s) >= mins(next) + MIN_MINUTES) ?? to);
    onChange({ date, from: next, to: nextTo });
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Date" htmlFor="date">
          <Input id="date" type="date" min={minDate} value={date} onChange={(e) => e.target.value && onChange({ ...value, date: e.target.value })} />
        </Field>
        <Field label="From" htmlFor="from">
          <Select id="from" value={from} onChange={(e) => setFrom(e.target.value)}>
            {fromOptions.map((s) => <option key={s} value={s}>{t12(s)}</option>)}
          </Select>
        </Field>
        <Field label="Until" htmlFor="to">
          <Select id="to" value={to} onChange={(e) => onChange({ ...value, to: e.target.value })}>
            {toOptions.map((s) => <option key={s} value={s}>{t12(s)}</option>)}
          </Select>
        </Field>
      </div>

      <div>
        <p className="mb-2 text-sm text-muted-foreground">Quick picks</p>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => {
            const on = from === p.from && to === p.to;
            return (
              <button
                key={p.label}
                type="button"
                aria-pressed={on}
                onClick={() => onChange({ date, from: p.from, to: p.to })}
                className={clsx(
                  "rounded-full border px-4 py-2 text-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                  on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background hover:bg-soft",
                )}
              >
                {p.label} · {t12(p.from)}–{t12(p.to)}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
