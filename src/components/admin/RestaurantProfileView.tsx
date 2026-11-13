'use client';

import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Field, Input } from '@/components/ui/input';
import { LoadingStatus } from '@/components/ui/loading';
import { Skeleton } from '@/components/ui/skeleton';
import { StateMessage } from '@/components/ui/state-message';
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard';
import { humanizeApiError } from '@/lib/api';
import { getRestaurantProfile, updateRestaurantProfile, type RestaurantProfile } from '@/lib/contentApi';
import { uploadImage, type ImageFolder } from '@/lib/uploadsApi';

type ProfileForm = {
  name: string;
  description: string;
  logo_url: string;
  photo_url: string;
  address: string;
  phone: string;
  email: string;
  latitude: string;
  longitude: string;
};
const empty: ProfileForm = {
  name: '', description: '', logo_url: '', photo_url: '', address: '',
  phone: '', email: '', latitude: '', longitude: '',
};
const formFrom = (profile: RestaurantProfile): ProfileForm => ({
  name: profile.name ?? '',
  description: profile.description ?? '',
  logo_url: profile.logo_url ?? '',
  photo_url: profile.photo_url ?? '',
  address: profile.address ?? '',
  phone: profile.phone ?? '',
  email: profile.email ?? '',
  latitude: profile.latitude === null ? '' : String(profile.latitude),
  longitude: profile.longitude === null ? '' : String(profile.longitude),
});

export function RestaurantProfileView() {
  const [form, setForm] = useState<ProfileForm | null>(null);
  const [saved, setSaved] = useState<ProfileForm | null>(null);
  const [configured, setConfigured] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState<ImageFolder | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    getRestaurantProfile().then((profile) => {
      if (!active) return;
      const value = formFrom(profile);
      setForm(value);
      setSaved(value);
      setConfigured(profile.configured === true);
      setError(null);
    }).catch((cause: unknown) => active && setError(humanizeApiError(cause)));
    return () => { active = false; };
  }, [attempt]);

  const dirty = useMemo(() => Boolean(form && saved && JSON.stringify(form) !== JSON.stringify(saved)), [form, saved]);
  useUnsavedChangesGuard(dirty);

  async function upload(file: File | undefined, target: 'logo_url' | 'photo_url') {
    if (!file || !form) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Choose a JPEG, PNG or WebP image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be 5 MB or smaller.');
      return;
    }
    const folder: ImageFolder = 'profile';
    setUploading(folder);
    setError(null);
    try {
      const result = await uploadImage(file, folder);
      setForm((current) => current ? { ...current, [target]: result.url } : current);
      setNotice('Image uploaded. Save the profile to apply it.');
    } catch (cause) {
      setError(humanizeApiError(cause));
    } finally {
      setUploading(null);
    }
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!form || busy) return;
    const hasLat = form.latitude.trim() !== '';
    const hasLng = form.longitude.trim() !== '';
    if (hasLat !== hasLng) {
      setError('Latitude and longitude must be provided together.');
      return;
    }
    const latitude = hasLat ? Number(form.latitude) : null;
    const longitude = hasLng ? Number(form.longitude) : null;
    if (hasLat && (!Number.isFinite(latitude) || latitude! < -90 || latitude! > 90 ||
      !Number.isFinite(longitude) || longitude! < -180 || longitude! > 180)) {
      setError('Enter a valid latitude (-90 to 90) and longitude (-180 to 180).');
      return;
    }
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const result = await updateRestaurantProfile({
        name: form.name.trim(),
        description: form.description.trim() || null,
        logo_url: form.logo_url.trim() || null,
        photo_url: form.photo_url.trim() || null,
        address: form.address.trim() || null,
        phone: form.phone.trim() || null,
        email: form.email.trim() || null,
        latitude,
        longitude,
      });
      const value = formFrom(result);
      setForm(value);
      setSaved(value);
      setConfigured(true);
      setNotice('Restaurant profile saved.');
    } catch (cause) {
      setError(humanizeApiError(cause));
    } finally {
      setBusy(false);
    }
  }

  if (!form && !error) return <Skeleton className="h-80" />;
  if (!form) return <StateMessage title="Couldn't load restaurant profile" description={error ?? undefined}>
    <Button onClick={() => { setError(null); setAttempt((value) => value + 1); }}>Retry</Button>
  </StateMessage>;

  return (
    <Card className="max-w-3xl">
      {!configured && <p role="note" className="mb-4 rounded-lg bg-warning/15 p-3 text-sm">The restaurant profile has not been configured yet. Add the public details below.</p>}
      {error && <p role="alert" className="mb-4 rounded-lg bg-danger/10 p-3 text-sm text-danger">{error}</p>}
      {notice && <p role="status" className="mb-4 rounded-lg bg-success/10 p-3 text-sm">{notice}</p>}
      <form className="space-y-4" onSubmit={(event) => void save(event)}>
        <Field label="Restaurant name" htmlFor="profile-name"><Input id="profile-name" required maxLength={100} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></Field>
        <label className="block text-sm">
          <span className="mb-1 block font-medium">Description</span>
          <textarea maxLength={4000} className="min-h-28 w-full rounded-lg border border-border bg-background px-3 py-2" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Address" htmlFor="profile-address"><Input id="profile-address" value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} /></Field>
          <Field label="Phone" htmlFor="profile-phone"><Input id="profile-phone" type="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></Field>
          <Field label="Email" htmlFor="profile-email"><Input id="profile-email" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></Field>
          <Field label="Latitude" htmlFor="profile-lat"><Input id="profile-lat" type="number" step="any" min={-90} max={90} value={form.latitude} onChange={(event) => setForm({ ...form, latitude: event.target.value })} /></Field>
          <Field label="Longitude" htmlFor="profile-lng"><Input id="profile-lng" type="number" step="any" min={-180} max={180} value={form.longitude} onChange={(event) => setForm({ ...form, longitude: event.target.value })} /></Field>
        </div>
        {(['logo_url', 'photo_url'] as const).map((field) => {
          const label = field === 'logo_url' ? 'Restaurant logo' : 'Restaurant photo';
          return (
            <div key={field} className="block text-sm">
              <label htmlFor={`profile-${field}`} className="block">
                <span className="mb-1 block font-medium">{label} (JPEG, PNG or WebP; up to 5 MB)</span>
                <input
                  id={`profile-${field}`}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={uploading !== null}
                  onChange={(event) => {
                    const file = event.currentTarget.files?.[0];
                    event.currentTarget.value = '';
                    void upload(file, field);
                  }}
                />
              </label>
              {form[field] && (
                <div className="mt-2 flex flex-wrap items-start gap-3">
                  <img
                    src={form[field]}
                    alt={`${field === 'logo_url' ? 'Logo' : 'Restaurant'} preview`}
                    className="max-h-40 rounded-lg object-cover"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={busy || uploading !== null}
                    onClick={() => {
                      setForm((current) => current ? { ...current, [field]: '' } : current);
                      setError(null);
                      setNotice(`${label} removed from the draft. Save the profile to apply the change.`);
                    }}
                  >
                    Remove {field === 'logo_url' ? 'logo' : 'photo'}
                  </Button>
                </div>
              )}
            </div>
          );
        })}
        {uploading && <LoadingStatus label="Uploading image" />}
        <Button type="submit" loading={busy} disabled={uploading !== null || !dirty}>{busy ? 'Saving…' : 'Save profile'}</Button>
      </form>
    </Card>
  );
}
