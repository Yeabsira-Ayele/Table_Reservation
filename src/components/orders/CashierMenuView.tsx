"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StateMessage } from "@/components/ui/state-message";
import { humanizeApiError } from "@/lib/api";
import {
  formatMoney,
  listMenuCategories,
  listMenuItems,
} from "@/lib/ordersApi";
import type { OrderMenuCategory, OrderMenuItem } from "@/types/orders";

export function CashierMenuView() {
  const [categories, setCategories] = useState<OrderMenuCategory[]>([]);
  const [items, setItems] = useState<OrderMenuItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<number | "all">("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [refreshedAt, setRefreshedAt] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    Promise.all([listMenuCategories(), listMenuItems()])
      .then(([cats, menu]) => {
        if (!live) return;
        setCategories(cats);
        setItems(menu);
      })
      .catch((err) => {
        if (live) setError(humanizeApiError(err));
      })
      .finally(() => {
        if (live) setLoading(false);
      });
    return () => {
      live = false;
    };
  }, []);

  async function handleRefresh() {
    setRefreshing(true);
    setError("");
    try {
      const [cats, menu] = await Promise.all([
        listMenuCategories(),
        listMenuItems(),
      ]);
      setCategories(cats);
      setItems(menu);
      setActiveCategory((prev) =>
        prev === "all" || cats.some((c) => c.category_id === prev) ? prev : "all",
      );
      setRefreshedAt(new Date().toLocaleTimeString());
    } catch (err) {
      setError(humanizeApiError(err));
    } finally {
      setRefreshing(false);
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (activeCategory !== "all" && item.category.category_id !== activeCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.category.name.toLowerCase().includes(q) ||
        (item.description ?? "").toLowerCase().includes(q)
      );
    });
  }, [items, activeCategory, search]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-semibold">Menu (read-only)</h1>
          <p className="text-xs text-muted-foreground">
            Same live menu as the public page (VAT included). Unavailable or hidden dishes are excluded.
            {refreshedAt ? ` · Last refreshed: ${refreshedAt}` : ""}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          loading={refreshing}
          onClick={handleRefresh}
        >
          Refresh menu
        </Button>
      </div>

      <div className="space-y-3 rounded-xl border border-border bg-card p-4">
        <Input
          aria-label="Search menu"
          placeholder="Search dish name or category…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-10 sm:max-w-sm"
        />

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant={activeCategory === "all" ? "default" : "outline"}
            onClick={() => setActiveCategory("all")}
          >
            All ({items.length})
          </Button>
          {categories.map((cat) => {
            const count = items.filter((i) => i.category.category_id === cat.category_id).length;
            return (
              <Button
                key={cat.category_id}
                type="button"
                size="sm"
                variant={activeCategory === cat.category_id ? "default" : "outline"}
                onClick={() => setActiveCategory(cat.category_id)}
              >
                {cat.name} ({count})
              </Button>
            );
          })}
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-danger">
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading menu…</p>
      ) : filtered.length === 0 ? (
        <StateMessage
          title="No dishes found"
          description="Try clearing the search or choosing another category."
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <div
              key={item.food_id}
              className="flex flex-col justify-between rounded-xl border border-border bg-card p-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-semibold">{item.name}</h2>
                  <span className="shrink-0 text-sm font-semibold">
                    {formatMoney(item.price)} ETB
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{item.category.name}</p>
                {item.description && (
                  <p className="mt-2 text-xs text-muted-foreground">{item.description}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
