"use client";

import { usePathname } from "next/navigation";
import { useApi } from "@/hooks/use-api";
import type { AuthUser } from "@/lib/authApi";
import { SignOutButton } from "@/components/admin/SignOutButton";

const TITLES: Record<string, string> = {
  "/admin": "Dashboard",
  "/admin/reservations": "Reservations",
  "/admin/customers": "Customers",
  "/admin/floor-plan": "Floor plan",
  "/admin/availability": "Availability",
  "/admin/opening-hours": "Opening hours",
  "/admin/menu": "Menu",
  "/admin/chefs": "Chefs",
  "/admin/testimonials": "Testimonials",
  "/admin/profile": "Restaurant profile",
  "/admin/settings": "Settings",
};

export function AdminHeader() {
  const pathname = usePathname();
  const user = useApi<AuthUser>("/auth/me");
  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-border bg-card/90 px-4 pl-16 backdrop-blur sm:px-6 sm:pl-16 lg:px-8">
      <div>
        <h1 className="font-serif text-xl font-semibold">{TITLES[pathname] ?? "Admin"}</h1>
        {user.data ? <p className="text-xs text-muted-foreground">{user.data.name}</p> : user.error ? <p className="text-xs text-danger" title={user.error}>Account details unavailable</p> : null}
      </div>
      <SignOutButton />
    </header>
  );
}
