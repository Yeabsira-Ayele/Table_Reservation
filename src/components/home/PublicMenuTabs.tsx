"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import type { PublicFoodItem } from "@/lib/contentApi";

export default function PublicMenuTabs({
  categories,
  items,
}: {
  categories: Array<{ category_id: number; name: string }>;
  items: PublicFoodItem[];
}) {
  const [selected, setSelected] = useState<number | null>(categories[0]?.category_id ?? null);
  const categoryId = categories.some((category) => category.category_id === selected)
    ? selected
    : categories[0]?.category_id ?? null;
  const filtered = useMemo(
    () => items.filter((item) => item.category.category_id === categoryId),
    [categoryId, items],
  );
  if (!categories.length || !items.length) return <p className="text-sm text-muted-foreground">Our menu is being updated.</p>;

  return (
    <div>
      <div role="tablist" aria-label="Menu categories" className="mb-5 flex flex-wrap gap-2">
        {categories.map((category) => (
          <button
            key={category.category_id}
            id={`menu-tab-${category.category_id}`}
            type="button"
            role="tab"
            aria-selected={categoryId === category.category_id}
            aria-controls={`menu-panel-${category.category_id}`}
            className={`min-h-11 rounded-full border px-4 text-sm ${categoryId === category.category_id ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-soft"}`}
            onClick={() => setSelected(category.category_id)}
          >{category.name}</button>
        ))}
      </div>
      {categories.map((category) => category.category_id === categoryId && (
        <ul key={category.category_id} id={`menu-panel-${category.category_id}`} role="tabpanel" aria-labelledby={`menu-tab-${category.category_id}`} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <li key={item.food_id} className="overflow-hidden rounded-2xl border border-border bg-card">
              {item.photo_url && <Image src={item.photo_url} alt="" width={800} height={400} unoptimized className="h-40 w-full object-cover" />}
              <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-serif text-lg font-semibold">{item.name}</h3>
                  <span className="shrink-0 text-sm font-medium">{formatPrice(item.price)}</span>
                </div>
                {item.description && <p className="mt-2 text-sm text-muted-foreground">{item.description}</p>}
              </div>
            </li>
          ))}
          {filtered.length === 0 && <li className="text-sm text-muted-foreground">No dishes in this category yet.</li>}
        </ul>
      ))}
    </div>
  );
}

function formatPrice(value: string) {
  const amount = Number(value);
  return Number.isFinite(amount)
    ? new Intl.NumberFormat(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount)
    : "Price unavailable";
}
