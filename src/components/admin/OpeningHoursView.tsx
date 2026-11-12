'use client';

import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { StateMessage } from '@/components/ui/state-message';
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard';
import { humanizeApiError } from '@/lib/api';
import { getOpeningHours, updateOpeningHours, type OpeningHour } from '@/lib/contentApi';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const EMPTY: OpeningHour[] = DAYS.map((_, day_of_week) => ({
  day_of_week,
  is_closed: true,
  open_time: '09:00',
  close_time: '17:00',
}));

export function completeOpeningHoursWeek(rows: OpeningHour[]): OpeningHour[] {
  const byDay = new Map(rows.map((day) => [day.day_of_week, day]));
  return EMPTY.map((defaultDay) => byDay.get(defaultDay.day_of_week) ?? defaultDay);
}

export function OpeningHoursView() {
  const [days, setDays] = useState<OpeningHour[] | null>(null);
  const [saved, setSaved] = useState<OpeningHour[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    getOpeningHours().then((rows) => {
      if (!active) return;
      const ordered = completeOpeningHoursWeek(rows);
      setDays(ordered);
      setSaved(ordered);
      setError(null);
    }).catch((cause: unknown) => {
      if (active) setError(humanizeApiError(cause));
    });
    return () => { active = false; };
  }, [attempt]);

  const dirty = Boolean(days && saved && JSON.stringify(days) !== JSON.stringify(saved));
  useUnsavedChangesGuard(dirty);
  const validation = useMemo(() => {
    if (!days) return null;
    if (days.length !== 7 || new Set(days.map((day) => day.day_of_week)).size !== 7) return 'All seven weekdays are required.';
    const invalid = days.find((day) => !day.is_closed && day.open_time >= day.close_time);
    return invalid ? `${DAYS[invalid.day_of_week]}: opening time must be before closing time.` : null;
  }, [days]);

  function update(dayIndex: number, patch: Partial<OpeningHour>) {
    setDays((current) => current?.map((day) => day.day_of_week === dayIndex ? { ...day, ...patch } : day) ?? null);
    setNotice(null);
  }

  async function publish() {
    if (!days || validation || busy) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const result = await updateOpeningHours(days);
      setDays(result);
      setSaved(result);
      setNotice('Opening hours published. The public website and booking availability now use these hours.');
    } catch (cause) {
      setError(humanizeApiError(cause));
    } finally {
      setBusy(false);
    }
  }

  if (!days && !error) return <Skeleton className="h-72" />;
  if (!days) return <StateMessage title="Couldn't load opening hours" description={error ?? undefined}>
    <Button onClick={() => { setError(null); setAttempt((value) => value + 1); }}>Retry</Button>
  </StateMessage>;

  return (
    <div className="max-w-3xl space-y-4">
      <p className="text-sm text-muted-foreground">Edit the weekly schedule, then publish to apply it to the public website and booking availability.</p>
      {error && <p role="alert" className="rounded-lg bg-danger/10 p-3 text-sm text-danger">{error}</p>}
      {notice && <p role="status" className="rounded-lg bg-success/10 p-3 text-sm">{notice}</p>}
      {validation && <p role="alert" className="rounded-lg bg-danger/10 p-3 text-sm text-danger">{validation}</p>}
      <div className="space-y-3">
        {DAYS.map((name, dayIndex) => {
          const day = days.find((entry) => entry.day_of_week === dayIndex)!;
          return (
            <Card key={dayIndex} className="grid gap-3 sm:grid-cols-[1fr_auto_1fr_1fr] sm:items-end">
              <h2 className="font-medium">{name}</h2>
              <label className="flex min-h-11 items-center gap-2 text-sm">
                <input type="checkbox" checked={day.is_closed} onChange={(event) => update(dayIndex, { is_closed: event.target.checked })} />
                Closed
              </label>
              <label className="block text-sm">
                <span className="mb-1 block text-muted-foreground">Opens</span>
                <input type="time" disabled={day.is_closed} className="min-h-11 w-full rounded-lg border border-border bg-background px-3" value={day.open_time} onChange={(event) => update(dayIndex, { open_time: event.target.value })} />
              </label>
              <label className="block text-sm">
                <span className="mb-1 block text-muted-foreground">Last seating / booking must end by</span>
                <input type="time" disabled={day.is_closed} className="min-h-11 w-full rounded-lg border border-border bg-background px-3" value={day.close_time} onChange={(event) => update(dayIndex, { close_time: event.target.value })} />
              </label>
            </Card>
          );
        })}
      </div>
      <Button loading={busy} disabled={!dirty || Boolean(validation)} onClick={() => void publish()}>{busy ? 'Publishing…' : 'Publish opening hours'}</Button>
    </div>
  );
}
