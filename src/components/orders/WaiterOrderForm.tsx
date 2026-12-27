"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/input";
import { humanizeApiError } from "@/lib/api";
import {
  addOrderItems,
  createOrder,
  formatMoney,
  listMenuCategories,
  listMenuItems,
  listOrderTables,
  makeIdempotencyKey,
} from "@/lib/ordersApi";
import type { OrderMenuCategory, OrderMenuItem, OrderRecord, OrderTableOption } from "@/types/orders";

interface DraftItem {
  foodItemId: number;
  name: string;
  unitPrice: string;
  quantity: number;
  note: string;
}

export function WaiterOrderForm({
  mode = "create",
  orderId,
  onOrderUpdated,
}: {
  mode?: "create" | "append";
  orderId?: string;
  onOrderUpdated?: (order: OrderRecord) => void;
}) {
  const router = useRouter();
  const clientOrderKeyRef = useRef<string>(makeIdempotencyKey());
  const [categories, setCategories] = useState<OrderMenuCategory[]>([]);
  const [menuItems, setMenuItems] = useState<OrderMenuItem[]>([]);
  const [tables, setTables] = useState<OrderTableOption[]>([]);
  const [menuLoading, setMenuLoading] = useState(true);
  const [tablesLoading, setTablesLoading] = useState(mode === "create");
  const [tablesReady, setTablesReady] = useState(mode !== "create");
  const [tablesError, setTablesError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [menuNotice, setMenuNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const [activeCategory, setActiveCategory] = useState<number | "all">("all");
  const [search, setSearch] = useState("");
  const [tableChoice, setTableChoice] = useState("");
  const [notes, setNotes] = useState("");
  const [draft, setDraft] = useState<DraftItem[]>([]);

  async function refreshMenu(isManual: boolean) {
    if (isManual) {
      setRefreshing(true);
      setMenuNotice("");
    }
    setError("");
    try {
      const [cats, items] = await Promise.all([
        listMenuCategories(),
        listMenuItems(),
      ]);
      setCategories(cats);
      setMenuItems(items);
      setActiveCategory((prev) =>
        prev === "all" || cats.some((c) => c.category_id === prev) ? prev : "all",
      );
      if (isManual) {
        const availableMap = new Map(items.map((i) => [i.food_id, i]));
        const removedNames: string[] = [];
        let priceUpdated = false;
        setDraft((prev) =>
          prev.flatMap((entry) => {
            const latest = availableMap.get(entry.foodItemId);
            if (!latest) {
              removedNames.push(entry.name);
              return [];
            }
            if (latest.price !== entry.unitPrice || latest.name !== entry.name) {
              priceUpdated = true;
            }
            return [{ ...entry, name: latest.name, unitPrice: latest.price }];
          }),
        );
        if (removedNames.length > 0) {
          setMenuNotice(
            `Menu refreshed. Removed unavailable dish(es) from your draft: ${removedNames.join(", ")}.`,
          );
        } else if (priceUpdated) {
          setMenuNotice("Menu refreshed. Draft prices updated to match current menu.");
        } else {
          setMenuNotice("Menu refreshed.");
        }
      }
    } catch (err) {
      setError(humanizeApiError(err));
    } finally {
      if (isManual) setRefreshing(false);
    }
  }

  useEffect(() => {
    let live = true;
    Promise.all([listMenuCategories(), listMenuItems()])
      .then(([cats, items]) => {
        if (!live) return;
        setCategories(cats);
        setMenuItems(items);
      })
      .catch((err) => {
        if (live) setError(humanizeApiError(err));
      })
      .finally(() => {
        if (live) setMenuLoading(false);
      });
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    if (mode !== "create") return;
    let live = true;
    setTablesLoading(true);
    setTablesError("");
    setTablesReady(false);
    listOrderTables()
      .then((tableRows) => {
        if (!live) return;
        setTables(tableRows);
        setTablesReady(true);
      })
      .catch((err) => {
        if (!live) return;
        setTables([]);
        setTablesError(humanizeApiError(err));
      })
      .finally(() => {
        if (live) setTablesLoading(false);
      });
    return () => {
      live = false;
    };
  }, [mode]);

  const filteredMenu = useMemo(() => {
    const q = search.trim().toLowerCase();
    return menuItems.filter((item) => {
      if (activeCategory !== "all" && item.category.category_id !== activeCategory) {
        return false;
      }
      if (!q) return true;
      return item.name.toLowerCase().includes(q) || item.category.name.toLowerCase().includes(q);
    });
  }, [menuItems, activeCategory, search]);

  const draftTotal = useMemo(
    () => draft.reduce((sum, item) => sum + Number(item.unitPrice) * item.quantity, 0),
    [draft],
  );

  function addToDraft(item: OrderMenuItem) {
    setDraft((prev) => {
      const existing = prev.find((d) => d.foodItemId === item.food_id);
      if (existing) {
        return prev.map((d) =>
          d.foodItemId === item.food_id ? { ...d, quantity: Math.min(100, d.quantity + 1) } : d,
        );
      }
      return [
        ...prev,
        {
          foodItemId: item.food_id,
          name: item.name,
          unitPrice: item.price,
          quantity: 1,
          note: "",
        },
      ];
    });
  }

  function changeQty(foodItemId: number, delta: number) {
    setDraft((prev) =>
      prev
        .map((d) =>
          d.foodItemId === foodItemId ? { ...d, quantity: d.quantity + delta } : d,
        )
        .filter((d) => d.quantity > 0),
    );
  }

  function changeNote(foodItemId: number, note: string) {
    setDraft((prev) =>
      prev.map((d) => (d.foodItemId === foodItemId ? { ...d, note } : d)),
    );
  }

  async function retryTables() {
    setTablesLoading(true);
    setTablesError("");
    setTablesReady(false);
    try {
      const tableRows = await listOrderTables();
      setTables(tableRows);
      setTablesReady(true);
    } catch (err) {
      setTables([]);
      setTablesError(humanizeApiError(err));
    } finally {
      setTablesLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (draft.length === 0) {
      setError("Add at least one menu item.");
      return;
    }
    if (mode === "create" && (!tablesReady || !tableChoice)) {
      setError("Choose a table or takeaway after table choices finish loading.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      const payloadItems = draft.map((d) => ({
        foodItemId: d.foodItemId,
        quantity: d.quantity,
        ...(d.note.trim() ? { note: d.note.trim() } : {}),
      }));

      if (mode === "append" && orderId) {
        const updated = await addOrderItems(orderId, payloadItems);
        setDraft([]);
        onOrderUpdated?.(updated);
      } else {
        const created = await createOrder({
          clientOrderKey: clientOrderKeyRef.current,
          ...(tableChoice !== "takeaway" ? { tableId: tableChoice } : {}),
          ...(notes.trim() ? { notes: notes.trim() } : {}),
          items: payloadItems,
        });
        router.push(`/waiter/orders/${created.id}`);
      }
    } catch (err) {
      setError(humanizeApiError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {mode === "create" && (
        <div className="rounded-xl border border-border bg-card p-4">
          <Field label="Table or takeaway" htmlFor="order-table">
            <Select
              id="order-table"
              value={tableChoice}
              disabled={!tablesReady}
              onChange={(e) => setTableChoice(e.target.value)}
            >
              <option value="" disabled>
                {tablesLoading
                  ? "Loading table choices…"
                  : tablesError
                    ? "Table choices unavailable"
                    : "Choose a table or takeaway"}
              </option>
              {tables.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
              {tablesReady && <option value="takeaway">Takeaway / No table</option>}
            </Select>
          </Field>
          {tablesError && (
            <div className="mt-3 flex items-center gap-3">
              <p role="alert" className="text-xs text-danger">{tablesError}</p>
              <Button type="button" size="sm" variant="outline" loading={tablesLoading} onClick={() => void retryTables()}>
                Retry
              </Button>
            </div>
          )}
        </div>
      )}

      <div className="space-y-3 rounded-xl border border-border bg-card p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-semibold">Menu (VAT included)</h2>
          <div className="flex items-center gap-2 sm:w-auto">
            <Input
              aria-label="Search menu items"
              placeholder="Search menu…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 sm:w-56"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              loading={refreshing}
              onClick={() => void refreshMenu(true)}
            >
              Refresh menu
            </Button>
          </div>
        </div>
        {menuNotice && (
          <p role="status" className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs">
            {menuNotice}
          </p>
        )}

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant={activeCategory === "all" ? "default" : "outline"}
            onClick={() => setActiveCategory("all")}
          >
            All
          </Button>
          {categories.map((cat) => (
            <Button
              key={cat.category_id}
              type="button"
              size="sm"
              variant={activeCategory === cat.category_id ? "default" : "outline"}
              onClick={() => setActiveCategory(cat.category_id)}
            >
              {cat.name}
            </Button>
          ))}
        </div>

        {menuLoading ? (
          <p className="py-6 text-center text-sm text-muted-foreground">Loading menu…</p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {filteredMenu.map((item) => {
            const inDraft = draft.find((d) => d.foodItemId === item.food_id);
            return (
              <button
                key={item.food_id}
                type="button"
                onClick={() => addToDraft(item)}
                className="flex min-h-16 items-center justify-between rounded-xl border border-border bg-background p-3 text-left transition-colors hover:bg-muted/60"
              >
                <div className="pr-3">
                  <p className="text-sm font-medium">{item.name}</p>
                  <p className="text-xs text-muted-foreground">{item.category.name}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold">{formatMoney(item.price)} ETB</p>
                  {inDraft && (
                    <p className="text-xs font-medium text-primary">In order: {inDraft.quantity}</p>
                  )}
                </div>
              </button>
            );
            })}
            {filteredMenu.length === 0 && (
              <p className="col-span-full py-6 text-center text-sm text-muted-foreground">
                No matching menu items found.
              </p>
            )}
          </div>
        )}
      </div>

      <div className="space-y-3 rounded-xl border border-border bg-card p-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">
            {mode === "append" ? "Items to add" : "Order summary"} ({draft.reduce((s, d) => s + d.quantity, 0)})
          </h2>
          <p className="text-base font-semibold">{formatMoney(draftTotal)} ETB</p>
        </div>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_260px]">
          <div className="order-2 space-y-3 lg:order-1">
            {draft.length === 0 ? (
              <p className="text-sm text-muted-foreground">Tap any menu item above to add it.</p>
            ) : (
              <div className="space-y-3">
                {draft.map((item) => (
              <div
                key={item.foodItemId}
                className="space-y-2 rounded-lg border border-border bg-background p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium">{item.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatMoney(item.unitPrice)} ETB each
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      aria-label={`Decrease quantity for ${item.name}`}
                      onClick={() => changeQty(item.foodItemId, -1)}
                    >
                      −
                    </Button>
                    <span className="w-6 text-center text-sm font-semibold">{item.quantity}</span>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      aria-label={`Increase quantity for ${item.name}`}
                      onClick={() => changeQty(item.foodItemId, 1)}
                    >
                      +
                    </Button>
                  </div>
                </div>
                <Input
                  placeholder="Optional item note"
                  maxLength={250}
                  value={item.note}
                  onChange={(e) => changeNote(item.foodItemId, e.target.value)}
                  className="h-9 text-sm"
                />
              </div>
                ))}
              </div>
            )}
          </div>
          {mode === "create" && (
            <div className="order-1 lg:order-2">
              <Field label="Order note (optional)" htmlFor="order-notes">
                <Input
                  id="order-notes"
                  maxLength={500}
                  placeholder="e.g. No onions, serve drinks first"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </Field>
            </div>
          )}
        </div>

        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}

        <Button
          type="submit"
          size="lg"
          full
          loading={busy}
          disabled={
            draft.length === 0 ||
            (mode === "create" && (!tablesReady || !tableChoice))
          }
        >
          {mode === "append" ? "Add items to order" : "Submit order"}
        </Button>
      </div>
    </form>
  );
}
