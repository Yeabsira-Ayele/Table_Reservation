'use client';

import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { AsyncButton } from '@/components/ui/async-button';
import { Card } from '@/components/ui/card';
import { Field, Input, Select } from '@/components/ui/input';
import { LoadingStatus } from '@/components/ui/loading';
import { Skeleton } from '@/components/ui/skeleton';
import { StateMessage } from '@/components/ui/state-message';
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard';
import { humanizeApiError } from '@/lib/api';
import { useAdminFeedback } from '@/providers/AdminFeedbackProvider';
import {
  createFoodCategory, createFoodItem, deleteFoodCategory, deleteFoodItem,
  getFoodCategories, getFoodItems, setFoodItemAvailability, updateFoodCategory,
  updateFoodItem, type FoodCategory, type FoodItem,
} from '@/lib/contentApi';
import { uploadImage } from '@/lib/uploadsApi';

type DishForm = {
  category_id: number;
  name: string;
  description: string;
  photo_url: string;
  price: string;
  sort_order: number;
};
const EMPTY_DISH: DishForm = { category_id: 0, name: '', description: '', photo_url: '', price: '', sort_order: 0 };

export function MenuView() {
  const { confirm, notify } = useAdminFeedback();
  const [categories, setCategories] = useState<FoodCategory[] | null>(null);
  const [items, setItems] = useState<FoodItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [categoryName, setCategoryName] = useState('');
  const [editingCategory, setEditingCategory] = useState<number | null>(null);
  const [dish, setDish] = useState<DishForm>(EMPTY_DISH);
  const [savedDish, setSavedDish] = useState<DishForm>(EMPTY_DISH);
  const [editingDish, setEditingDish] = useState<number | null>(null);
  const [busyAction, setBusyAction] = useState<'category' | 'dish' | 'item' | null>(null);
  const [uploading, setUploading] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const busy = busyAction !== null;

  async function load() {
    const [categoryRows, itemRows] = await Promise.all([getFoodCategories(), getFoodItems()]);
    setCategories(categoryRows);
    setItems(itemRows);
  }

  useEffect(() => {
    let active = true;
    Promise.all([getFoodCategories(), getFoodItems()])
      .then(([categoryRows, itemRows]) => {
        if (!active) return;
        setCategories(categoryRows);
        setItems(itemRows);
        setError(null);
      })
      .catch((cause: unknown) => active && setError(humanizeApiError(cause)));
    return () => { active = false; };
  }, [attempt]);

  const dirty = useMemo(() => JSON.stringify(dish) !== JSON.stringify(savedDish), [dish, savedDish]);
  useUnsavedChangesGuard(dirty);

  function resetDish() {
    const next = { ...EMPTY_DISH, category_id: categories?.[0]?.category_id ?? 0 };
    setDish(next);
    setSavedDish(next);
    setEditingDish(null);
  }

  async function saveCategory(event: React.FormEvent) {
    event.preventDefault();
    const name = categoryName.trim();
    if (!name || busy) return;
    setError(null);
    setNotice(null);
    setBusyAction('category');
    try {
      if (editingCategory === null) await createFoodCategory(name);
      else await updateFoodCategory(editingCategory, name);
      setCategoryName('');
      setEditingCategory(null);
      await load();
      setNotice('Category saved.');
    } catch (cause) {
      setError(humanizeApiError(cause));
    } finally {
      setBusyAction(null);
    }
  }

  async function removeCategory(category: FoodCategory) {
    if (busy) return;
    if (!await confirm({
      title: 'Delete category?',
      message: `Delete category "${category.name}"?`,
      confirmLabel: 'Delete',
      variant: 'destructive',
    })) return;
    setBusyAction('item');
    setError(null);
    setNotice(null);
    try {
      await deleteFoodCategory(category.category_id);
      await load();
      notify('success', 'Category deleted.');
    } catch (cause) {
      notify('error', humanizeApiError(cause));
    } finally {
      setBusyAction(null);
    }
  }

  function editDish(item: FoodItem) {
    const next = {
      category_id: item.category_id,
      name: item.name,
      description: item.description ?? '',
      photo_url: item.photo_url ?? '',
      price: item.price,
      sort_order: item.sort_order,
    };
    setDish(next);
    setSavedDish(next);
    setEditingDish(item.food_id);
    setError(null);
  }

  async function saveDish(event: React.FormEvent) {
    event.preventDefault();
    const price = Number(dish.price);
    if (!dish.name.trim() || !Number.isFinite(price) || price < 0 || !dish.category_id || busy) {
      setError('Enter a dish name, choose a category, and use a valid non-negative price.');
      return;
    }
    setError(null);
    setNotice(null);
    setBusyAction('dish');
    const value = {
      category_id: dish.category_id,
      name: dish.name.trim(),
      description: dish.description.trim() || null,
      photo_url: dish.photo_url.trim() || null,
      price,
      sort_order: dish.sort_order,
    };
    try {
      if (editingDish === null) await createFoodItem({ ...value, is_available: true });
      else await updateFoodItem(editingDish, value);
      await load();
      resetDish();
      setNotice('Dish saved.');
    } catch (cause) {
      setError(humanizeApiError(cause));
    } finally {
      setBusyAction(null);
    }
  }

  async function toggleAvailability(item: FoodItem) {
    if (busy) return;
    setBusyAction('item');
    setError(null);
    try {
      await setFoodItemAvailability(item.food_id, !item.is_available);
      await load();
      setNotice(`${item.name} is now ${item.is_available ? 'unavailable' : 'available'}.`);
    } catch (cause) {
      setError(humanizeApiError(cause));
    } finally {
      setBusyAction(null);
    }
  }

  async function removeDish(item: FoodItem) {
    if (busy) return;
    if (!await confirm({
      title: 'Delete dish?',
      message: `Delete "${item.name}"?`,
      confirmLabel: 'Delete',
      variant: 'destructive',
    })) return;
    setBusyAction('item');
    setError(null);
    setNotice(null);
    try {
      await deleteFoodItem(item.food_id);
      await load();
      if (editingDish === item.food_id) resetDish();
      notify('success', 'Dish deleted.');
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
      const result = await uploadImage(file, 'food');
      setDish((current) => ({ ...current, photo_url: result.url }));
      setNotice('Image uploaded. Save the dish to apply it.');
    } catch (cause) {
      setError(humanizeApiError(cause));
    } finally {
      setUploading(false);
    }
  }

  if ((!categories || !items) && !error) return <Skeleton className="h-72" />;
  if (!categories || !items) return <StateMessage title="Couldn't load menu" description={error ?? undefined}>
    <Button onClick={() => { setError(null); setAttempt((value) => value + 1); }}>Retry</Button>
  </StateMessage>;

  return (
    <div className="space-y-5">
      {error && <p role="alert" className="rounded-lg bg-danger/10 p-3 text-sm text-danger">{error}</p>}
      {notice && <p role="status" className="rounded-lg bg-success/10 p-3 text-sm">{notice}</p>}
      <Card>
        <h2 className="mb-3 font-medium">Categories</h2>
        <form className="mb-4 flex flex-wrap gap-2" onSubmit={(event) => void saveCategory(event)}>
          <label className="sr-only" htmlFor="category-name">Category name</label>
          <Input id="category-name" className="min-w-52 flex-1" required maxLength={50} value={categoryName} onChange={(event) => setCategoryName(event.target.value)} placeholder="Category name" />
          <Button type="submit" loading={busyAction === 'category'} disabled={busy || uploading}>{editingCategory === null ? 'Add category' : 'Rename category'}</Button>
          {editingCategory !== null && <Button type="button" variant="outline" onClick={() => { setEditingCategory(null); setCategoryName(''); }}>Cancel</Button>}
        </form>
        {categories.length === 0 ? <p className="py-3 text-sm text-muted-foreground">No categories yet.</p> : (
          <ul className="divide-y divide-border">
            {categories.map((category) => (
              <li key={category.category_id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span>{category.name} <span className="text-sm text-muted-foreground">({category._count?.items ?? 0} dishes)</span></span>
                <span className="flex gap-2">
                  <Button size="sm" variant="outline" disabled={busy} onClick={() => { setCategoryName(category.name); setEditingCategory(category.category_id); }}>Rename</Button>
                  <AsyncButton size="sm" variant="outline" disabled={busy} onAction={() => removeCategory(category)}>Delete</AsyncButton>
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(18rem,0.7fr)]">
        <section className="space-y-3">
          {items.length === 0 ? <Card><p className="py-6 text-center text-sm text-muted-foreground">No dishes have been added.</p></Card> : items.map((item) => (
            <Card key={item.food_id} className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-medium">{item.name}</h3>
                <p className="text-sm text-muted-foreground">{item.category.name} · {item.price} · Order {item.sort_order}</p>
                {item.description && <p className="text-sm text-muted-foreground">{item.description}</p>}
              </div>
              <div className="flex flex-wrap gap-2">
                <AsyncButton size="sm" variant="outline" disabled={busy} onAction={() => toggleAvailability(item)}>{item.is_available ? 'Mark unavailable' : 'Mark available'}</AsyncButton>
                <Button size="sm" variant="outline" disabled={busy} onClick={() => editDish(item)}>Edit</Button>
                <AsyncButton size="sm" variant="outline" disabled={busy} onAction={() => removeDish(item)}>Delete</AsyncButton>
              </div>
            </Card>
          ))}
        </section>
        <Card>
          <form className="space-y-4" onSubmit={(event) => void saveDish(event)}>
            <h2 className="font-medium">{editingDish === null ? 'Add dish' : 'Edit dish'}</h2>
            <Field label="Name" htmlFor="dish-name"><Input id="dish-name" required maxLength={100} value={dish.name} onChange={(event) => setDish({ ...dish, name: event.target.value })} /></Field>
            <Field label="Category" htmlFor="dish-category">
              <Select id="dish-category" required value={dish.category_id || ''} onChange={(event) => setDish({ ...dish, category_id: Number(event.target.value) })}>
                <option value="" disabled>Select a category</option>
                {categories.map((category) => <option key={category.category_id} value={category.category_id}>{category.name}</option>)}
              </Select>
            </Field>
            <Field label="Price" htmlFor="dish-price"><Input id="dish-price" type="number" min={0} step="0.01" required value={dish.price} onChange={(event) => setDish({ ...dish, price: event.target.value })} /></Field>
            <label className="block text-sm">
              <span className="mb-1 block font-medium">Description</span>
              <textarea maxLength={2000} className="min-h-24 w-full rounded-lg border border-border bg-background px-3 py-2" value={dish.description} onChange={(event) => setDish({ ...dish, description: event.target.value })} />
            </label>
            <Field label="Sort order" htmlFor="dish-order"><Input id="dish-order" type="number" min={0} step={1} value={dish.sort_order} onChange={(event) => setDish({ ...dish, sort_order: Number(event.target.value) })} /></Field>
            <label className="block text-sm">
              <span className="mb-1 block font-medium">Photo (JPEG, PNG or WebP; up to 5 MB)</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading} onChange={(event) => void upload(event.target.files?.[0])} />
            </label>
            {uploading && <LoadingStatus label="Uploading image" />}
            {dish.photo_url && <img src={dish.photo_url} alt="Dish photo preview" className="max-h-40 rounded-lg object-cover" />}
            <div className="flex gap-2">
              <Button type="submit" loading={busyAction === 'dish'} disabled={busy || uploading || categories.length === 0}>{busyAction === 'dish' ? 'Saving…' : 'Save dish'}</Button>
              {editingDish !== null && <Button type="button" variant="outline" onClick={resetDish}>Cancel edit</Button>}
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
