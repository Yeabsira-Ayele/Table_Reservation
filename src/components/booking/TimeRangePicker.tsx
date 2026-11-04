"use client";

import { Field, Select } from "@/components/ui/input";
import { addDays, fmtDate, mins, t12 } from "@/lib/bookingTime";
import type { OpeningHour } from "@/lib/contentApi";

export interface Range {
  date: string;
  from: string;
  to: string;
}

function slotValues(open: string, close: string, isToday: boolean): string[] {
  const start = mins(open);
  const end = mins(close);
  const nowInRestaurant = new Date(Date.now() + 3 * 60 * 60 * 1000);
  const earliest = isToday ? nowInRestaurant.getUTCHours() * 60 + nowInRestaurant.getUTCMinutes() : start;
  const firstSlot = Math.max(start, Math.ceil((earliest + 1) / 30) * 30);
  const values: string[] = [];
  for (let minute = firstSlot; minute + 30 <= end; minute += 30) {
    values.push(`${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`);
  }
  return values;
}

function dateList(minDate: string, hours: OpeningHour[]) {
  const byDay = new Map(hours.map((day) => [day.day_of_week, day]));
  const noHoursConfigured = hours.length === 0;
  return Array.from({ length: 90 }, (_, index) => {
    const date = addDays(minDate, index);
    const day = new Date(`${date}T00:00:00.000Z`).getUTCDay();
    return { date, closed: noHoursConfigured ? false : byDay.get(day)?.is_closed ?? true };
  });
}

export function TimeRangePicker({
  value,
  onChange,
  minDate,
  hours,
}: {
  value: Range;
  onChange: (next: Range) => void;
  minDate: string;
  hours: OpeningHour[];
}) {
  const dates = dateList(minDate, hours);
  const dateEntry = dates.find((entry) => entry.date === value.date);
  const dayIndex = new Date(`${value.date}T00:00:00.000Z`).getUTCDay();
  const dayHours = hours.find((day) => day.day_of_week === dayIndex);
  const closingTime = dayHours?.close_time ?? "23:30";
  const starts = hours.length === 0
    ? slotValues("00:00", closingTime, value.date === minDate)
    : dayHours && !dayHours.is_closed
      ? slotValues(dayHours.open_time, dayHours.close_time, value.date === minDate)
    : [];
  const from = starts.includes(value.from) ? value.from : starts[0] ?? "";
  const fromMinute = from ? mins(from) : Number.POSITIVE_INFINITY;
  const endMinute = hours.length === 0
    ? mins(closingTime)
    : dayHours && !dayHours.is_closed
      ? mins(dayHours.close_time)
      : 0;
  const ends = from
    ? Array.from({ length: Math.max(0, Math.ceil((endMinute - fromMinute) / 30)) }, (_, index) => fromMinute + (index + 1) * 30)
      .filter((minute) => minute <= endMinute)
      .map((minute) => `${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`)
    : [];
  const to = ends.includes(value.to) ? value.to : ends[0] ?? "";

  function endValues(start: string, close: string): string[] {
    const values: string[] = [];
    for (let minute = mins(start) + 30; minute <= mins(close); minute += 30) {
      values.push(`${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`);
    }
    return values;
  }

  function chooseDate(date: string) {
    const day = new Date(`${date}T00:00:00.000Z`).getUTCDay();
    const selectedHours = hours.find((entry) => entry.day_of_week === day);
    if (hours.length > 0 && (!selectedHours || selectedHours.is_closed)) return;
    const open = selectedHours?.open_time ?? "00:00";
    const close = selectedHours?.close_time ?? "23:30";
    const choices = slotValues(open, close, date === minDate);
    const first = choices[0] ?? "";
    const nextEnd = first ? endValues(first, close)[0] ?? "" : "";
    onChange({ date, from: first, to: nextEnd });
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Date" htmlFor="booking-date">
          <Select id="booking-date" value={value.date} onChange={(event) => chooseDate(event.target.value)}>
            {dates.map((entry) => (
              <option key={entry.date} value={entry.date} disabled={entry.closed}>
                {fmtDate(entry.date)}{entry.closed ? " · Closed" : ""}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="From" htmlFor="booking-from">
          <Select
            id="booking-from"
            disabled={starts.length === 0}
            value={from}
            onChange={(event) => {
              const start = event.target.value;
              const choices = endValues(start, closingTime);
              const nextEnd = choices.includes(value.to) ? value.to : choices[0] ?? "";
              onChange({ ...value, from: start, to: nextEnd });
            }}
          >
            {starts.map((slot) => <option key={slot} value={slot}>{t12(slot)}</option>)}
          </Select>
        </Field>
        <Field label="Until" htmlFor="booking-until">
          <Select id="booking-until" disabled={ends.length === 0} value={to} onChange={(event) => onChange({ ...value, from, to: event.target.value })}>
            {ends.map((slot) => <option key={slot} value={slot}>{t12(slot)}</option>)}
          </Select>
        </Field>
      </div>
      {dateEntry?.closed || (hours.length > 0 && (!dayHours || dayHours.is_closed))
        ? <p role="status" className="text-sm text-muted-foreground">The restaurant is closed on this date.</p>
        : hours.length === 0
          ? <p className="text-sm text-muted-foreground">No opening hours are configured. Select a future 30-minute slot.</p>
        : <p className="text-sm text-muted-foreground">Bookings must start and end during opening hours. Last booking end: {t12(dayHours?.close_time ?? "23:30")}.</p>}
    </div>
  );
}
