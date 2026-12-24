"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/input";
import { StateMessage } from "@/components/ui/state-message";
import { humanizeApiError } from "@/lib/api";
import {
  createStaffAccount,
  deactivateStaffAccount,
  listStaffAccounts,
  resetStaffPassword,
} from "@/lib/staffAccountsApi";
import type { ManagedStaffRole, StaffAccount } from "@/types/staffAccounts";

export function StaffAccountsView() {
  const [accounts, setAccounts] = useState<StaffAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState<number | "create" | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<ManagedStaffRole>("waiter");

  const [resettingId, setResettingId] = useState<number | null>(null);
  const [newPassword, setNewPassword] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const rows = await listStaffAccounts();
      setAccounts(rows);
    } catch (err) {
      setError(humanizeApiError(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setBusyId("create");
    setError("");
    setNotice("");
    try {
      const created = await createStaffAccount({ name, email, password, role });
      setAccounts((prev) => [created, ...prev]);
      setName("");
      setEmail("");
      setPassword("");
      setNotice(`Created ${created.role} account for ${created.name}.`);
    } catch (err) {
      setError(humanizeApiError(err));
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeactivate(account: StaffAccount) {
    setBusyId(account.id);
    setError("");
    setNotice("");
    try {
      const updated = await deactivateStaffAccount(account.id);
      setAccounts((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
      setNotice(`Deactivated ${updated.name}. All active sessions were ended immediately.`);
    } catch (err) {
      setError(humanizeApiError(err));
    } finally {
      setBusyId(null);
    }
  }

  async function handleResetPassword(e: React.FormEvent, account: StaffAccount) {
    e.preventDefault();
    setBusyId(account.id);
    setError("");
    setNotice("");
    try {
      await resetStaffPassword(account.id, newPassword);
      setResettingId(null);
      setNewPassword("");
      setNotice(`Password reset for ${account.name}. They must sign in again.`);
    } catch (err) {
      setError(humanizeApiError(err));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold">Waiter &amp; Cashier Accounts</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Create logins for waiters and cashiers, deactivate staff immediately, or reset forgotten passwords.
        </p>
      </div>

      <form onSubmit={handleCreate} className="grid gap-4 rounded-xl border border-border bg-card p-4 sm:grid-cols-2">
        <h2 className="font-semibold sm:col-span-2">Add new account</h2>
        <Field label="Full name" htmlFor="staff-name">
          <Input
            id="staff-name"
            required
            minLength={2}
            maxLength={100}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </Field>
        <Field label="Email" htmlFor="staff-email">
          <Input
            id="staff-email"
            type="email"
            required
            maxLength={255}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        <Field label="Temporary password (min 8 chars)" htmlFor="staff-password">
          <Input
            id="staff-password"
            type="password"
            required
            minLength={8}
            maxLength={128}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>
        <Field label="Role" htmlFor="staff-role">
          <Select
            id="staff-role"
            value={role}
            onChange={(e) => setRole(e.target.value as ManagedStaffRole)}
          >
            <option value="waiter">Waiter</option>
            <option value="cashier">Cashier</option>
          </Select>
        </Field>
        <div className="sm:col-span-2">
          <Button type="submit" loading={busyId === "create"}>
            Create account
          </Button>
        </div>
      </form>

      {error && (
        <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-danger">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm">
          {notice}
        </p>
      )}

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading accounts…</p>
      ) : accounts.length === 0 ? (
        <StateMessage
          title="No waiter or cashier accounts yet"
          description="Use the form above to add your first waiter or cashier login."
        />
      ) : (
        <div className="space-y-3">
          {accounts.map((account) => {
            const isResetting = resettingId === account.id;
            return (
              <div key={account.id} className="rounded-xl border border-border bg-card p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">
                      {account.name}{" "}
                      <span className="ml-2 rounded-md border border-border bg-muted px-2 py-0.5 text-xs font-medium capitalize">
                        {account.role}
                      </span>
                      {!account.isActive && (
                        <span className="ml-2 rounded-md border border-destructive/30 bg-destructive/10 px-2 py-0.5 text-xs font-medium text-danger">
                          Deactivated
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-muted-foreground">{account.email}</p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setResettingId(isResetting ? null : account.id);
                        setNewPassword("");
                      }}
                    >
                      Reset password
                    </Button>
                    {account.isActive && (
                      <Button
                        type="button"
                        size="sm"
                        variant="danger"
                        loading={busyId === account.id}
                        onClick={() => handleDeactivate(account)}
                      >
                        Deactivate
                      </Button>
                    )}
                  </div>
                </div>

                {isResetting && (
                  <form
                    onSubmit={(e) => handleResetPassword(e, account)}
                    className="mt-3 flex flex-col gap-2 border-t border-border pt-3 sm:flex-row sm:items-end"
                  >
                    <div className="flex-1">
                      <Field label="New password (min 8 chars)" htmlFor={`pw-${account.id}`}>
                        <Input
                          id={`pw-${account.id}`}
                          type="password"
                          required
                          minLength={8}
                          maxLength={128}
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="h-10"
                        />
                      </Field>
                    </div>
                    <Button type="submit" size="sm" loading={busyId === account.id}>
                      Save password
                    </Button>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
