"use client";

import { useMemo, useState } from "react";
import { ChefHat, Coffee, Leaf, Star, Utensils } from "lucide-react";
import type { PublicFoodItem } from "@/lib/contentApi";
import { LoadingImage } from "@/components/ui/loading-image";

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
  if (!categories.length || !items.length) {
    return <p className="premium-card rounded-2xl border p-5 text-sm">Our menu is being updated.</p>;
  }

  return (
    <div>
      <header className="mb-8 text-center md:mb-10">
        <div aria-hidden="true" className="mb-1 flex items-center justify-center gap-5 text-premium-accent">
          <span className="h-px w-20 bg-gradient-to-r from-transparent to-current sm:w-36" />
          <ChefHat className="size-10 stroke-[1.7]" />
          <span className="h-px w-20 bg-gradient-to-l from-transparent to-current sm:w-36" />
        </div>
        <h2 id="menu-heading" className="font-serif text-4xl font-semibold tracking-tight text-premium-foreground sm:text-5xl">
          Our Delicious <span className="font-serif italic font-medium text-premium-accent">Menu</span>
        </h2>
        <div className="mt-2 flex items-center justify-center gap-4 text-premium-muted">
          <span aria-hidden="true" className="h-px w-10 bg-gradient-to-r from-transparent to-premium-accent" />
          <p className="premium-accent font-serif text-lg italic">Taste the best, crafted with love</p>
          <span aria-hidden="true" className="h-px w-10 bg-gradient-to-l from-transparent to-premium-accent" />
        </div>
      </header>
      <div role="tablist" aria-label="Menu categories" className="mb-7 flex flex-wrap gap-2.5">
        {categories.map((category) => (
          <MenuCategoryTab
            key={category.category_id}
            id={category.category_id}
            name={category.name}
            selected={categoryId === category.category_id}
            onSelect={() => setSelected(category.category_id)}
          />
        ))}
      </div>
      {categories.map((category) => category.category_id === categoryId && (
        <ul key={category.category_id} id={`menu-panel-${category.category_id}`} role="tabpanel" aria-labelledby={`menu-tab-${category.category_id}`} className="content-transition grid min-w-0 auto-rows-fr items-stretch gap-4 md:grid-cols-2 xl:grid-cols-3 xl:gap-6">
          {filtered.map((item) => (
            <li key={item.food_id} className="premium-card group relative isolate h-full min-w-0 overflow-hidden rounded-[2rem] border p-4 shadow-[0_18px_42px_rgba(0,0,0,0.18)] transition duration-300 hover:-translate-y-1 hover:border-premium-accent hover:shadow-[0_22px_48px_rgba(0,0,0,0.3)] sm:p-5 xl:p-6">
              <svg aria-hidden="true" viewBox="0 0 100 180" className="pointer-events-none absolute left-1 top-2 -z-10 h-40 w-20 text-premium-border/20">
                <path d="M8 172C35 128 43 76 81 10M23 139C8 123 7 107 7 93C22 101 31 114 28 130M39 106C28 88 31 71 35 58C49 70 54 84 47 100M56 74C48 58 54 42 61 29C72 44 74 58 65 70" fill="none" stroke="currentColor" strokeWidth="3" />
              </svg>
              <div className="relative mx-auto mt-1 aspect-square w-[min(70%,12rem)] overflow-hidden rounded-full border-[5px] border-premium-border bg-premium-background p-1 shadow-[0_0_0_3px_rgba(214,165,58,0.16),0_12px_30px_rgba(0,0,0,0.4)] sm:w-[min(72%,13rem)]">
                {item.photo_url ? (
                  <LoadingImage src={item.photo_url} alt={item.name} fill sizes="(max-width: 640px) 72vw, (max-width: 1280px) 38vw, 260px" className="rounded-full object-cover transition duration-500 group-hover:scale-105" />
                ) : (
                  <div className="premium-image-placeholder grid h-full w-full place-items-center rounded-full">
                    <Utensils aria-hidden="true" className="size-12 stroke-[1.25]" />
                  </div>
                )}
              </div>
              <div className="mt-4">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-serif text-2xl font-semibold sm:text-[1.7rem]">{item.name}</h3>
                  <span className="shrink-0 text-sm font-bold text-premium-accent sm:text-base">{formatPrice(item.price)}</span>
                </div>
                <div aria-hidden="true" className="relative my-3 h-px bg-gradient-to-r from-premium-border via-premium-accent to-premium-border">
                  <span className="absolute left-1/2 top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rotate-45 border border-premium-accent bg-premium-background" />
                </div>
                {item.description && <p className="min-h-24 text-sm leading-relaxed">{item.description}</p>}
              </div>
            </li>
          ))}
          {filtered.length === 0 && <li className="premium-card rounded-xl border p-5 text-sm">No dishes in this category yet.</li>}
        </ul>
      ))}
    </div>
  );
}

function MenuCategoryTab({
  id,
  name,
  selected,
  onSelect,
}: {
  id: number;
  name: string;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      id={`menu-tab-${id}`}
      type="button"
      role="tab"
      aria-selected={selected}
      aria-controls={`menu-panel-${id}`}
      className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-accent focus-visible:ring-offset-2 focus-visible:ring-offset-premium-background ${
        selected
          ? "border-primary bg-primary text-primary-foreground shadow-[0_4px_18px_rgba(222,170,53,0.28)]"
          : "premium-tab border-premium-border hover:border-premium-accent hover:bg-premium-background"
      }`}
      onClick={onSelect}
    >
      <CategoryIcon name={name} />
      {name}
    </button>
  );
}

function CategoryIcon({ name }: { name: string }) {
  const category = name.toLocaleLowerCase();
  const iconClassName = "size-5 stroke-[2.1]";
  if (/breakfast|brunch|morning/.test(category)) {
    return <Coffee aria-hidden="true" className={iconClassName} />;
  }
  if (/fast|lent|vegetarian|vegan/.test(category)) {
    return <Leaf aria-hidden="true" className={iconClassName} />;
  }
  if (/main|special|featured/.test(category)) {
    return <Star aria-hidden="true" className={iconClassName} />;
  }
  return <Utensils aria-hidden="true" className={iconClassName} />;
}

function formatPrice(value: string) {
  const amount = Number(value);
  return Number.isFinite(amount)
    ? `${new Intl.NumberFormat(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount)} ETB`
    : "Price unavailable";
}
