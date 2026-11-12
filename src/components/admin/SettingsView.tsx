'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { StateMessage } from '@/components/ui/state-message';
import { humanizeApiError } from '@/lib/api';
import { getSettings, updateSettings, type AdminSettings } from '@/lib/settingsApi';
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard';

export function SettingsView() {
  const [settings, setSettings] = useState<AdminSettings | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<AdminSettings | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    getSettings().then((value) => {
      if (active) {
        setSettings(value);
        setSaved(value);
        setError(null);
      }
    }).catch((cause: unknown) => {
      if (active) setError(humanizeApiError(cause));
    });
    return () => { active = false; };
  }, [attempt]);

  const dirty = Boolean(settings && saved && JSON.stringify(settings) !== JSON.stringify(saved));
  useUnsavedChangesGuard(dirty);

  async function save() {
    if (!settings || saving) return;
    if (!Number.isInteger(settings.maxItemsPerGroup) || settings.maxItemsPerGroup < 1 ||
        !Number.isInteger(settings.maxGuestsPerGroup) || settings.maxGuestsPerGroup < 1) {
      setError('Both booking limits must be whole numbers of at least 1.');
      return;
    }
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const result = await updateSettings(settings);
      setSettings(result);
      setSaved(result);
      setNotice('Settings saved.');
    } catch (cause) {
      setError(humanizeApiError(cause));
    } finally {
      setSaving(false);
    }
  }

  if (!settings && !error) return <Skeleton className="h-64" />;
  if (!settings) {
    return (
      <StateMessage title="Couldn't load settings" description={error ?? undefined}>
        <Button onClick={() => { setError(null); setAttempt((current) => current + 1); }}>Try again</Button>
      </StateMessage>
    );
  }

  return (
    <section className="max-w-2xl space-y-5 rounded-xl border border-border bg-card p-5">
      {error && <p role="alert" className="rounded-lg bg-danger/10 p-3 text-sm text-danger">{error}</p>}
      {notice && <p role="status" className="rounded-lg bg-success/10 p-3 text-sm">{notice}</p>}
      <label className="block text-sm">
        <span className="mb-1 block font-medium">Maximum items per booking group</span>
        <input type="number" min={1} step={1} className="w-full rounded-lg border border-border bg-background px-3 py-2 sm:max-w-xs" value={settings.maxItemsPerGroup} onChange={(event) => setSettings({ ...settings, maxItemsPerGroup: Number(event.target.value) })} />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block font-medium">Maximum guests per booking group</span>
        <input type="number" min={1} step={1} className="w-full rounded-lg border border-border bg-background px-3 py-2 sm:max-w-xs" value={settings.maxGuestsPerGroup} onChange={(event) => setSettings({ ...settings, maxGuestsPerGroup: Number(event.target.value) })} />
      </label>
      <div className="rounded-lg border border-border p-3">
        <label className="flex items-start gap-3">
          <input type="checkbox" className="mt-1" checked={settings.bookingProtectionEnabled} onChange={(event) => setSettings({ ...settings, bookingProtectionEnabled: event.target.checked })} />
          <span>
            <span className="block font-medium">Booking protection</span>
            <span className="block text-sm text-muted-foreground">When enabled, risky publishes that affect future bookings are blocked.</span>
          </span>
        </label>
        {settings.bookingProtectionEnabled && (
          <p role="note" className="mt-3 rounded-md bg-warning/15 p-2 text-sm">Turning booking protection on blocks risky publishes that would affect booked units.</p>
        )}
      </div>
      <Button loading={saving} disabled={!dirty} onClick={() => void save()}>{saving ? 'Saving…' : 'Save settings'}</Button>
    </section>
  );
}
