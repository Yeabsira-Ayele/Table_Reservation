"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/input";
import { humanizeApiError } from "@/lib/api";
import { formatMoney, resolveShortage } from "@/lib/ordersApi";
import type { SettlementRecord, ShortageResolutionType } from "@/types/orders";

export function ShortageResolutionModal({
  settlement,
  onClose,
  onResolved,
}: {
  settlement: SettlementRecord;
  onClose: () => void;
  onResolved: () => void;
}) {
  const [resolutionType, setResolutionType] = useState<ShortageResolutionType>("paid_back");
  const [amount, setAmount] = useState(settlement.remainingShortage);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await resolveShortage(settlement.id, {
        resolutionType,
        amount: amount.trim(),
        note: note.trim(),
      });
      onResolved();
    } catch (err) {
      setError(humanizeApiError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md space-y-4 rounded-xl border border-border bg-card p-5 shadow-xl"
      >
        <div>
          <h2 className="text-lg font-semibold">Resolve shortage — {settlement.waiter.name}</h2>
          <p className="text-sm text-muted-foreground">
            Remaining balance: {formatMoney(settlement.remainingShortage)} ETB (from {settlement.businessDate})
          </p>
        </div>

        <Field label="Resolution type" htmlFor="res-type">
          <Select
            id="res-type"
            value={resolutionType}
            onChange={(e) => setResolutionType(e.target.value as ShortageResolutionType)}
          >
            <option value="paid_back">Paid back in cash</option>
            <option value="salary_deduction">Salary deduction</option>
            <option value="waived">Waived by owner/admin</option>
          </Select>
        </Field>

        <Field label="Amount (ETB)" htmlFor="res-amount">
          <Input
            id="res-amount"
            required
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </Field>

        <Field label="Note (required)" htmlFor="res-note">
          <Input
            id="res-note"
            required
            minLength={3}
            maxLength={500}
            placeholder="Explain how this shortage was resolved"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </Field>

        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={busy}>
            Save resolution
          </Button>
        </div>
      </form>
    </div>
  );
}
