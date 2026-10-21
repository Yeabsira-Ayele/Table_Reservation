"use client";

import clsx from "clsx";
import { useState } from "react";
import type { MenuCategory, MenuItem } from "@/types/home";
import DishCard from "./DishCard";

// Client component: only the category filter needs state.
export default function MenuTabs({ items, categories }: { items: MenuItem[]; categories: MenuCategory[] }) {
  const [active, setActive] = useState<MenuCategory>(categories[0]);
  const visible = items.filter((item) => item.category === active);

  return (
    <>
      <div role="group" aria-label="Menu categories" className="mb-8 flex flex-wrap justify-center gap-2">
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            aria-pressed={category === active}
            onClick={() => setActive(category)}
            className={clsx(
              "h-10 rounded-full border px-4 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
              category === active ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-soft",
            )}
          >
            {category}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="text-center text-muted-foreground">Nothing in this category yet.</p>
      ) : (
        <ul className="flex flex-wrap justify-center gap-5">
          {visible.map((item) => (
            <li key={item.id} className="w-full sm:w-64">
              <DishCard dish={item} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
