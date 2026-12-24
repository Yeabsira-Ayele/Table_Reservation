"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { StateMessage } from "@/components/ui/state-message";
import { humanizeApiError } from "@/lib/api";
import { formatMoney } from "@/lib/ordersApi";
import { getAdminReports } from "@/lib/reportsApi";
import type { AdminReportsResponse, ReportPreset } from "@/types/reports";

const PRESETS: Array<{ value: ReportPreset; label: string }> = [
  { value: "today", label: "Today" },
  { value: "week", label: "This week" },
  { value: "month", label: "This month" },
  { value: "custom", label: "Custom range" },
];

export function ReportsView() {
  const [preset, setPreset] = useState<ReportPreset>("today");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [applied, setApplied] = useState<{ preset: ReportPreset; from?: string; to?: string }>({
    preset: "today",
  });
  const [report, setReport] = useState<AdminReportsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let live = true;
    getAdminReports(applied)
      .then((data) => {
        if (!live) return;
        setReport(data);
        setError("");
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
  }, [applied, reloadTick]);

  function selectPreset(next: ReportPreset) {
    setPreset(next);
    if (next !== "custom") {
      setLoading(true);
      setError("");
      setApplied({ preset: next });
    } else if (report) {
      setFrom((prev) => prev || report.range.from);
      setTo((prev) => prev || report.range.to);
    }
  }

  function applyCustom(e: React.FormEvent) {
    e.preventDefault();
    if (!from || !to) {
      setError("Select both start and end dates.");
      return;
    }
    setLoading(true);
    setError("");
    setApplied({ preset: "custom", from, to });
  }

  function handleRefresh() {
    setLoading(true);
    setError("");
    setReloadTick((t) => t + 1);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-semibold">Reports (read-only)</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Server-calculated totals using the 4:00 AM business day (UTC+3). Voided orders, removed items, and reversed payments are excluded from sales.
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" loading={loading} onClick={handleRefresh}>
          Refresh
        </Button>
      </div>

      <div className="space-y-3 rounded-xl border border-border bg-card p-4">
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <Button
              key={p.value}
              type="button"
              size="sm"
              variant={preset === p.value ? "default" : "outline"}
              onClick={() => selectPreset(p.value)}
            >
              {p.label}
            </Button>
          ))}
        </div>

        {preset === "custom" && (
          <form onSubmit={applyCustom} className="grid gap-3 pt-2 sm:grid-cols-3 sm:items-end">
            <Field label="From business date" htmlFor="report-from">
              <Input
                id="report-from"
                type="date"
                required
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="h-10"
              />
            </Field>
            <Field label="To business date" htmlFor="report-to">
              <Input
                id="report-to"
                type="date"
                required
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="h-10"
              />
            </Field>
            <Button type="submit" loading={loading}>
              Apply range
            </Button>
          </form>
        )}

        {report && (
          <p className="text-xs text-muted-foreground">
            Showing business dates <strong>{report.range.from}</strong> to <strong>{report.range.to}</strong>
          </p>
        )}
      </div>

      {error && (
        <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-danger">
          {error}
        </p>
      )}

      {loading && !report ? (
        <p className="text-sm text-muted-foreground">Loading reports…</p>
      ) : !report ? (
        <StateMessage title="No report available" description={error || "Try selecting another date range."} />
      ) : (
        <>
          <section className="space-y-3">
            <h2 className="text-lg font-semibold">Summary</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-border bg-card p-4">
                <p className="text-xs text-muted-foreground">Sales (sold)</p>
                <p className="mt-1 text-xl font-semibold">{formatMoney(report.summary.soldTotal)} ETB</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {report.summary.soldOrdersCount} order(s) · {report.summary.servedOrdersCount} served · {report.summary.openOrdersCount} open
                </p>
              </div>
              <div className="rounded-xl border border-border bg-card p-4">
                <p className="text-xs text-muted-foreground">Collected (paid)</p>
                <p className="mt-1 text-xl font-semibold">{formatMoney(report.summary.collectedTotal)} ETB</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Waiter: {formatMoney(report.summary.collectedByWaiter)} · Cashier: {formatMoney(report.summary.collectedByCashier)}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-card p-4">
                <p className="text-xs text-muted-foreground">Unpaid balance</p>
                <p className="mt-1 text-xl font-semibold text-danger">{formatMoney(report.summary.unpaidTotal)} ETB</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {report.summary.unpaidOrdersCount} unpaid/partial order(s)
                </p>
              </div>
              <div className="rounded-xl border border-border bg-card p-4">
                <p className="text-xs text-muted-foreground">Voided (excluded from sales)</p>
                <p className="mt-1 text-xl font-semibold">{formatMoney(report.summary.voidedTotal)} ETB</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {report.summary.voidedOrdersCount} voided · Removed items: {report.summary.removedItemsCount} ({formatMoney(report.summary.removedItemsValue)})
                </p>
              </div>
            </div>
            {Number(report.summary.openShortagesTotal) > 0 && (
              <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-danger">
                Current open waiter shortages (all time): <strong>{formatMoney(report.summary.openShortagesTotal)} ETB</strong>
              </p>
            )}
          </section>

          <section className="space-y-3 rounded-xl border border-border bg-card p-4">
            <h2 className="text-lg font-semibold">Waiters (ranked by sales)</h2>
            {report.waiters.length === 0 ? (
              <p className="text-sm text-muted-foreground">No waiter activity in this period.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-border text-xs text-muted-foreground">
                    <tr>
                      <th className="py-2 pr-3">Rank</th>
                      <th className="py-2 pr-3">Waiter</th>
                      <th className="py-2 pr-3 text-right">Served orders</th>
                      <th className="py-2 pr-3 text-right">Items sold</th>
                      <th className="py-2 pr-3 text-right">Sales (ETB)</th>
                      <th className="py-2 pr-3 text-right">Collected (ETB)</th>
                      <th className="py-2 text-right">Open shortage (ETB)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {report.waiters.map((w) => (
                      <tr key={w.waiterId}>
                        <td className="py-2 pr-3 font-medium">#{w.rank}</td>
                        <td className="py-2 pr-3">
                          <span className="font-medium">{w.name}</span>
                          {!w.isActive && (
                            <span className="ml-1 text-xs text-muted-foreground">(Inactive)</span>
                          )}
                        </td>
                        <td className="py-2 pr-3 text-right">{w.servedOrdersCount}</td>
                        <td className="py-2 pr-3 text-right">{w.itemsSold}</td>
                        <td className="py-2 pr-3 text-right font-semibold">{formatMoney(w.salesValue)}</td>
                        <td className="py-2 pr-3 text-right">{formatMoney(w.collectedValue)}</td>
                        <td className={`py-2 text-right ${Number(w.openShortageBalance) > 0 ? "font-semibold text-danger" : "text-muted-foreground"}`}>
                          {formatMoney(w.openShortageBalance)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="space-y-3 rounded-xl border border-border bg-card p-4">
            <h2 className="text-lg font-semibold">Cashiers (payments recorded &amp; settlements completed)</h2>
            {report.cashiers.length === 0 ? (
              <p className="text-sm text-muted-foreground">No payments or settlements recorded in this period.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-border text-xs text-muted-foreground">
                    <tr>
                      <th className="py-2 pr-3">Cashier</th>
                      <th className="py-2 pr-3 text-right">Payments</th>
                      <th className="py-2 pr-3 text-right">Cash</th>
                      <th className="py-2 pr-3 text-right">Card</th>
                      <th className="py-2 pr-3 text-right">Transfer</th>
                      <th className="py-2 pr-3 text-right">Mobile money</th>
                      <th className="py-2 pr-3 text-right">Total recorded</th>
                      <th className="py-2 text-right">Settlements</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {report.cashiers.map((c) => (
                      <tr key={c.userId}>
                        <td className="py-2 pr-3 font-medium">
                          {c.name}{" "}
                          <span className="text-xs font-normal text-muted-foreground capitalize">({c.role})</span>
                        </td>
                        <td className="py-2 pr-3 text-right">{c.paymentsCount}</td>
                        <td className="py-2 pr-3 text-right">{formatMoney(c.byMethod.cash)}</td>
                        <td className="py-2 pr-3 text-right">{formatMoney(c.byMethod.card)}</td>
                        <td className="py-2 pr-3 text-right">{formatMoney(c.byMethod.transfer)}</td>
                        <td className="py-2 pr-3 text-right">{formatMoney(c.byMethod.mobile_money)}</td>
                        <td className="py-2 pr-3 text-right font-semibold">{formatMoney(c.paymentsTotal)}</td>
                        <td className="py-2 text-right">
                          {c.settlementsCompletedCount} ({formatMoney(c.settlementsSubmittedTotal)} ETB)
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="space-y-4 rounded-xl border border-border bg-card p-4">
            <div>
              <h2 className="text-lg font-semibold">Food sales</h2>
              <p className="mt-1 text-xs text-muted-foreground">{report.categoryNote}</p>
            </div>

            {report.food.dishes.length === 0 ? (
              <p className="text-sm text-muted-foreground">No dishes sold in this period.</p>
            ) : (
              <>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-lg border border-border bg-background p-3">
                    <h3 className="mb-2 text-sm font-semibold">Best sellers</h3>
                    <div className="space-y-1.5 text-sm">
                      {report.food.bestSellers.map((d) => (
                        <div key={`best-${d.key}`} className="flex items-center justify-between gap-2">
                          <span>
                            {d.name} <span className="text-xs text-muted-foreground">({d.categoryName})</span>
                          </span>
                          <span className="shrink-0 font-medium">
                            {d.quantity} · {formatMoney(d.salesValue)} ETB
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-lg border border-border bg-background p-3">
                    <h3 className="mb-2 text-sm font-semibold">Worst sellers</h3>
                    <div className="space-y-1.5 text-sm">
                      {report.food.worstSellers.map((d) => (
                        <div key={`worst-${d.key}`} className="flex items-center justify-between gap-2">
                          <span>
                            {d.name} <span className="text-xs text-muted-foreground">({d.categoryName})</span>
                          </span>
                          <span className="shrink-0 font-medium">
                            {d.quantity} · {formatMoney(d.salesValue)} ETB
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="mb-2 text-sm font-semibold">By category</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-border text-xs text-muted-foreground">
                        <tr>
                          <th className="py-2 pr-3">Category</th>
                          <th className="py-2 pr-3 text-right">Dishes</th>
                          <th className="py-2 pr-3 text-right">Quantity</th>
                          <th className="py-2 text-right">Sales value (ETB)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {report.food.categories.map((cat) => (
                          <tr key={cat.categoryName}>
                            <td className="py-2 pr-3 font-medium">{cat.categoryName}</td>
                            <td className="py-2 pr-3 text-right">{cat.dishCount}</td>
                            <td className="py-2 pr-3 text-right">{cat.quantity}</td>
                            <td className="py-2 text-right font-semibold">{formatMoney(cat.salesValue)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div>
                  <h3 className="mb-2 text-sm font-semibold">By dish</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-border text-xs text-muted-foreground">
                        <tr>
                          <th className="py-2 pr-3">Dish</th>
                          <th className="py-2 pr-3">Category</th>
                          <th className="py-2 pr-3 text-right">Quantity</th>
                          <th className="py-2 text-right">Sales value (ETB)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {report.food.dishes.map((dish) => (
                          <tr key={dish.key}>
                            <td className="py-2 pr-3 font-medium">
                              {dish.name}
                              {dish.isDeleted && (
                                <span className="ml-1 text-xs font-normal text-muted-foreground">(deleted)</span>
                              )}
                            </td>
                            <td className="py-2 pr-3 text-muted-foreground">{dish.categoryName}</td>
                            <td className="py-2 pr-3 text-right">{dish.quantity}</td>
                            <td className="py-2 text-right font-semibold">{formatMoney(dish.salesValue)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </section>
        </>
      )}
    </div>
  );
}
