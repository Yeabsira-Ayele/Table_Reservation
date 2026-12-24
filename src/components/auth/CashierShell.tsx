"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { RoleGate, useSessionUser } from "@/components/auth/RoleGate";
import { SimpleSignOutButton } from "@/components/auth/SimpleSignOutButton";

function CashierHeader() {
  const user = useSessionUser();
  const isAdmin = user?.role === "owner" || user?.role === "admin";
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-card/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/cashier" className="font-serif text-lg font-semibold text-accent">
            Cashier Desk
          </Link>
          <nav aria-label="Cashier navigation" className="flex flex-wrap items-center gap-3 text-sm">
            <Link href="/cashier" className="text-muted-foreground hover:text-foreground">
              Orders
            </Link>
            <Link href="/cashier/menu" className="text-muted-foreground hover:text-foreground">
              Menu
            </Link>
            <Link href="/cashier/settlements" className="text-muted-foreground hover:text-foreground">
              Daily settlements
            </Link>
            {isAdmin && (
              <Link href="/admin" className="text-muted-foreground hover:text-foreground">
                Admin
              </Link>
            )}
          </nav>
        </div>
        <div className="flex items-center gap-2">
          {user && (
            <span className="hidden text-xs text-muted-foreground sm:inline">
              {user.name} ({user.role})
            </span>
          )}
          <SimpleSignOutButton />
        </div>
      </div>
    </header>
  );
}

export function CashierShell({ children }: { children: ReactNode }) {
  return (
    <RoleGate allowedRoles={["cashier", "admin", "owner"]}>
      <div className="min-h-dvh bg-background text-foreground">
        <CashierHeader />
        <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
      </div>
    </RoleGate>
  );
}
