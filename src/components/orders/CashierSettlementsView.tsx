"use client";

import { useCallback, useEffect, useState } from "react";
import { useSessionUser } from "@/components/auth/RoleGate";
import { ShortageResolutionModal } from "@/components/orders/ShortageResolutionModal";
import { WaiterSettlementCard } from "@/components/orders/WaiterSettlementCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StateMessage } from "@/components/ui/state-message";
import { humanizeApiError } from "@/lib/api";
import { formatMoney, getSettlementsSummary } from "@/lib/ordersApi";
import type { SettlementRecord, SettlementsSummaryResponse } from "@/types/orders";

export function CashierSettlementsView() {
  const user = useSessionUser();
  const isOwnerOrAdmin = user?.role === "owner" || user?.role === "admin";
  const [date, setDate] = useState("");
  const [data, setData] = useState<SettlementsSummaryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [resolving, setResolving] = useState<SettlementRecord | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getSettlementsSummary(date || undefined);
      setData(res);
      if (!date) setDate(res.currentBusinessDate);
    } catch (err) {
      setError(humanizeApiError(err));
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-semibold">Daily waiter settlements</h1>
          <p className="text-xs text-muted-foreground">
            Business day rolls over at 4:00 AM (UTC+3). Unpaid orders carry over until resolved.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Input
            type="date"
            aria-label="Settlement business date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="h-10 w-44"
          />
          <Button type="button" variant="outline" size="sm" onClick={load}>
            Refresh
          </Button>
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-danger">
          {error}
        </p>
      )}

      {loading || !data ? (
        <p className="text-sm text-muted-foreground">Loading settlement summary…</p>
      ) : (
        <>
          <section className="space-y-3">
            <h2 className="text-lg font-semibold">Waiters ({data.businessDate})</h2>
            {data.waiters.length === 0 ? (
              <StateMessage
                title="No waiter accounts or activity"
                description="Add waiter accounts from Admin → Waiter & cashier staff to begin tracking orders."
              />
            ) : (
              <div className="space-y-4">
                {data.waiters.map((summary) => (
                  <WaiterSettlementCard
                    key={`${summary.waiter.id}-${summary.unsettledWaiterCollectedAmount}-${summary.unsettledPaymentCount}`}
                    summary={summary}
                    businessDate={data.businessDate}
                    onSettled={load}
                  />
                ))}
              </div>
            )}
          </section>

          {data.openShortages.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-lg font-semibold">Open shortages</h2>
              <div className="space-y-3">
                {data.openShortages.map((s) => (
                  <div
                    key={s.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm"
                  >
                    <div>
                      <p className="font-semibold">
                        {s.waiter.name} — {formatMoney(s.remainingShortage)} ETB remaining
                      </p>
                      <p className="text-xs text-muted-foreground">
                        From {s.businessDate} · Expected {formatMoney(s.expectedAmount)} ETB · Submitted {formatMoney(s.submittedAmount)} ETB · Settled by {s.settledBy.name}
                      </p>
                    </div>
                    {isOwnerOrAdmin && (
                      <Button type="button" size="sm" onClick={() => setResolving(s)}>
                        Resolve shortage
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {data.settlements.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-lg font-semibold">Completed settlements ({data.businessDate})</h2>
              <div className="space-y-2">
                {data.settlements.map((s) => (
                  <div key={s.id} className="rounded-xl border border-border bg-card p-4 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold">{s.waiter.name}</p>
                        <p className="text-xs text-muted-foreground">
                          Settled by {s.settledBy.name} · {s.paymentCount} payment(s)
                          {s.acknowledgedUnpaidCount > 0
                            ? ` · Acknowledged ${s.acknowledgedUnpaidCount} unpaid/partial order(s)`
                            : ""}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">
                          {formatMoney(s.submittedAmount)} / {formatMoney(s.expectedAmount)} ETB
                        </p>
                        <p className={`text-xs ${Number(s.variance) < 0 ? "text-danger" : "text-muted-foreground"}`}>
                          Variance: {formatMoney(s.variance)} ETB ({s.shortageStatus})
                        </p>
                      </div>
                    </div>
                    {s.resolutions.length > 0 && (
                      <div className="mt-2 space-y-1 border-t border-border pt-2 text-xs text-muted-foreground">
                        {s.resolutions.map((r) => (
                          <p key={r.id}>
                            Resolved {formatMoney(r.amount)} ETB via {r.resolutionType.replace("_", " ")} by {r.resolvedBy.name} — {r.note}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {resolving && (
        <ShortageResolutionModal
          settlement={resolving}
          onClose={() => setResolving(null)}
          onResolved={() => {
            setResolving(null);
            void load();
          }}
        />
      )}
    </div>
  );
}
