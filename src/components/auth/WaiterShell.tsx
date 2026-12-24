"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { RoleGate, useSessionUser } from "@/components/auth/RoleGate";
import { SimpleSignOutButton } from "@/components/auth/SimpleSignOutButton";

function WaiterHeader() {
  const user = useSessionUser();
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-card/95 backdrop-blur">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-4">
          <Link href="/waiter" className="font-serif text-lg font-semibold text-accent">
            Waiter Orders
          </Link>
          <nav aria-label="Waiter navigation" className="flex items-center gap-3 text-sm">
            <Link href="/waiter" className="text-muted-foreground hover:text-foreground">
              My orders
            </Link>
            <Link href="/waiter/new" className="text-muted-foreground hover:text-foreground">
              New order
            </Link>
          </nav>
        </div>
        <div className="flex items-center gap-2">
          {user && <span className="hidden text-xs text-muted-foreground sm:inline">{user.name}</span>}
          <SimpleSignOutButton />
        </div>
      </div>
    </header>
  );
}

export function WaiterShell({ children }: { children: ReactNode }) {
  return (
    <RoleGate allowedRoles={["waiter", "cashier", "admin", "owner"]}>
      <div className="min-h-dvh bg-background text-foreground">
        <WaiterHeader />
        <main className="mx-auto max-w-4xl px-4 py-6">{children}</main>
      </div>
    </RoleGate>
  );
}
