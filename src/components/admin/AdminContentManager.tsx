'use client';

import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { AsyncButton } from '@/components/ui/async-button';
import { Card } from '@/components/ui/card';
import { Field, Input } from '@/components/ui/input';
import { LoadingStatus } from '@/components/ui/loading';
import { Skeleton } from '@/components/ui/skeleton';
import { StateMessage } from '@/components/ui/state-message';
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard';
import { humanizeApiError } from '@/lib/api';
import { useAdminFeedback } from '@/providers/AdminFeedbackProvider';
import {
  createChef, deleteChef, getChefs, setChefActive, updateChef,
  createTestimonial, deleteTestimonial, getTestimonials, setTestimonialPublished, updateTestimonial,
  type Chef, type Testimonial,
} from '@/lib/contentApi';
import { uploadImage, type ImageFolder } from '@/lib/uploadsApi';

type Kind = 'chefs' | 'testimonials';
type Entry = {
  id: number;
  name: string;
  title: string;
  description: string;
  photo_url: string;
  active: boolean;
  sort_order: number;
};
type Form = Omit<Entry, 'id' | 'active'>;
const INITIAL: Form = { name: '', title: '', description: '', photo_url: '', sort_order: 0 };

function toEntry(kind: Kind, row: Chef | Testimonial): Entry {
  if (kind === 'chefs') {
    const chef = row as Chef;
    return {
      id: chef.chef_id, name: chef.name, title: chef.title ?? '',
      description: chef.description ?? '', photo_url: chef.photo_url ?? '',
      active: chef.is_active, sort_order: chef.sort_order,
    };
  }
  const testimonial = row as Testimonial;
  return {
    id: testimonial.testimonial_id, name: testimonial.customer_name, title: '',
    description: testimonial.description, photo_url: testimonial.photo_url ?? '',
    active: testimonial.is_published, sort_order: testimonial.sort_order,
  };
}

export function AdminContentManager({ kind }: { kind: Kind }) {
  const { confirm, notify } = useAdminFeedback();
  const [rows, setRows] = useState<Entry[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [form, setForm] = useState<Form>(INITIAL);
  const [baseline, setBaseline] = useState<Form>(INITIAL);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [busyAction, setBusyAction] = useState<'save' | 'row-action' | null>(null);
  const [uploading, setUploading] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const busy = busyAction !== null;

  async function load() {
    const result = kind === 'chefs' ? await getChefs() : await getTestimonials();
    setRows(result.map((row) => toEntry(kind, row)));
  }

  useEffect(() => {
    let active = true;
    (kind === 'chefs' ? getChefs() : getTestimonials())
      .then((result) => {
        if (!active) return;
        setRows(result.map((row) => toEntry(kind, row)));
        setError(null);
      })
      .catch((cause: unknown) => active && setError(humanizeApiError(cause)));
    return () => { active = false; };
  }, [attempt, kind]);

  const dirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(baseline), [baseline, form]);
  useUnsavedChangesGuard(dirty);

  function edit(row: Entry) {
    const next = {
      name: row.name, title: row.title, description: row.description,
      photo_url: row.photo_url, sort_order: row.sort_order,
    };
    setForm(next);
    setBaseline(next);
    setEditingId(row.id);
    setError(null);
    setNotice(null);
  }

  function reset() {
    setForm(INITIAL);
    setBaseline(INITIAL);
    setEditingId(null);
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!form.name.trim() || !form.description.trim() || busy) {
      setError('Name and description are required.');
      return;
    }
    setBusyAction('save');
    setError(null);
    setNotice(null);
    try {
      if (kind === 'chefs') {
        const value = {
          name: form.name.trim(),
          title: form.title.trim() || null,
          description: form.description.trim() || null,
          photo_url: form.photo_url.trim() || null,
          sort_order: form.sort_order,
        };
        if (editingId === null) await createChef({ ...value, is_active: true });
        else await updateChef(editingId, value);
      } else {
        const value = {
          customer_name: form.name.trim(),
          description: form.description.trim(),
          photo_url: form.photo_url.trim() || null,
          sort_order: form.sort_order,
        };
        if (editingId === null) await createTestimonial({ ...value, is_published: false });
        else await updateTestimonial(editingId, value);
      }
      await load();
      reset();
      setNotice(`${kind === 'chefs' ? 'Chef' : 'Testimonial'} saved.`);
    } catch (cause) {
      setError(humanizeApiError(cause));
    } finally {
      setBusyAction(null);
    }
  }

  async function toggle(row: Entry) {
    if (busy) return;
    setBusyAction('row-action');
    setError(null);
    setNotice(null);
    try {
      if (kind === 'chefs') await setChefActive(row.id, !row.active);
      else await setTestimonialPublished(row.id, !row.active);
      await load();
      setNotice(`${row.name} ${row.active ? 'hidden' : kind === 'chefs' ? 'activated' : 'published'}.`);
    } catch (cause) {
      setError(humanizeApiError(cause));
    } finally {
      setBusyAction(null);
    }
  }

  async function remove(row: Entry) {
    if (busy) return;
    if (!await confirm({
      title: `Delete ${kind === 'chefs' ? 'chef' : 'testimonial'}?`,
      message: `Delete ${row.name}? This cannot be undone.`,
      confirmLabel: 'Delete',
      variant: 'destructive',
    })) return;
    setBusyAction('row-action');
    setError(null);
    setNotice(null);
    try {
      if (kind === 'chefs') await deleteChef(row.id);
      else await deleteTestimonial(row.id);
      await load();
      if (editingId === row.id) reset();
      notify('success', `${row.name} deleted.`);
    } catch (cause) {
      notify('error', humanizeApiError(cause));
    } finally {
      setBusyAction(null);
    }
  }

  async function upload(file: File | undefined) {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Choose a JPEG, PNG or WebP image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be 5 MB or smaller.');
      return;
    }
    setUploading(true);
    setError(null);
    try {
      const uploaded = await uploadImage(file, kind === 'chefs' ? 'chefs' : 'testimonials');
      setForm((current) => ({ ...current, photo_url: uploaded.url }));
      setNotice('Image uploaded. Save the form to apply it.');
    } catch (cause) {
      setError(humanizeApiError(cause));
    } finally {
      setUploading(false);
    }
  }

  if (!rows && !error) return <Skeleton className="h-72" />;
  if (!rows) return <StateMessage title={`Couldn't load ${kind}`} description={error ?? undefined}>
    <Button onClick={() => { setError(null); setAttempt((value) => value + 1); }}>Retry</Button>
  </StateMessage>;

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(18rem,0.7fr)]">
      <section className="space-y-3">
        {rows.length === 0 ? <Card><p className="py-6 text-center text-sm text-muted-foreground">No {kind} have been added.</p></Card> : rows.map((row) => (
          <Card key={row.id} className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="font-medium">{row.name}</h2>
              {row.title && <p className="text-sm text-muted-foreground">{row.title}</p>}
              <p className="line-clamp-2 text-sm text-muted-foreground">{row.description}</p>
              <p className="text-xs text-muted-foreground">Order {row.sort_order} · {row.active ? kind === 'chefs' ? 'Active' : 'Published' : kind === 'chefs' ? 'Inactive' : 'Unpublished'}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" disabled={busy} onClick={() => edit(row)}>Edit</Button>
              <AsyncButton variant="outline" size="sm" disabled={busy} onAction={() => toggle(row)}>{row.active ? kind === 'chefs' ? 'Deactivate' : 'Unpublish' : kind === 'chefs' ? 'Activate' : 'Publish'}</AsyncButton>
              <AsyncButton variant="outline" size="sm" disabled={busy} onAction={() => remove(row)}>Delete</AsyncButton>
            </div>
          </Card>
        ))}
      </section>
      <Card>
        <form className="space-y-4" onSubmit={(event) => void save(event)}>
          <h2 className="font-medium">{editingId === null ? `Add ${kind === 'chefs' ? 'chef' : 'testimonial'}` : 'Edit entry'}</h2>
          <Field label={kind === 'chefs' ? 'Name' : 'Customer name'} htmlFor="entry-name">
            <Input id="entry-name" required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
          </Field>
          {kind === 'chefs' && <Field label="Title (optional)" htmlFor="entry-title">
            <Input id="entry-title" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} />
          </Field>}
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Description</span>
            <textarea required maxLength={2000} className="min-h-28 w-full rounded-lg border border-border bg-background px-3 py-2" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
          </label>
          <Field label="Sort order" htmlFor="entry-order"><Input id="entry-order" type="number" min={0} step={1} value={form.sort_order} onChange={(event) => setForm({ ...form, sort_order: Number(event.target.value) })} /></Field>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Photo (JPEG, PNG or WebP; up to 5 MB)</span>
            <input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading} onChange={(event) => void upload(event.target.files?.[0])} />
          </label>
          {uploading && <LoadingStatus label="Uploading image" />}
          {form.photo_url && <img src={form.photo_url} alt="Uploaded photo preview" className="max-h-40 rounded-lg object-cover" />}
          {error && <p role="alert" className="rounded-lg bg-danger/10 p-2 text-sm text-danger">{error}</p>}
          {notice && <p role="status" className="rounded-lg bg-success/10 p-2 text-sm">{notice}</p>}
          <div className="flex flex-wrap gap-2">
            <Button type="submit" loading={busyAction === 'save'} disabled={busy || uploading}>{busyAction === 'save' ? 'Saving…' : 'Save'}</Button>
            {editingId !== null && <Button type="button" variant="outline" disabled={busy} onClick={reset}>Cancel edit</Button>}
          </div>
        </form>
      </Card>
    </div>
  );
}
