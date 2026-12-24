"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { Menu } from "lucide-react";
import clsx from "clsx";
import { Button } from "@/components/ui/button";
import { useAdminRole } from "@/components/admin/AuthGate";

const RESTAURANT_LINKS: Array<{ href: string; label: string; privileged?: boolean }> = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/reservations", label: "Reservations" },
  { href: "/admin/customers", label: "Customers" },
  { href: "/admin/floor-plan", label: "Floor plan" },
  { href: "/admin/availability", label: "Availability" },
  { href: "/admin/opening-hours", label: "Opening hours" },
  { href: "/admin/menu", label: "Menu" },
  { href: "/admin/chefs", label: "Chefs" },
  { href: "/admin/testimonials", label: "Testimonials" },
  { href: "/admin/contact-messages", label: "Contact messages", privileged: true },
  { href: "/admin/profile", label: "Restaurant profile" },
  { href: "/admin/settings", label: "Settings" },
  { href: "/cashier", label: "Cashier orders", privileged: true },
  { href: "/cashier/settlements", label: "Daily settlements", privileged: true },
  { href: "/admin/staff", label: "Waiter & cashier staff", privileged: true },
  { href: "/admin/reports", label: "Reports", privileged: true },
];

const HOTEL_LINKS = [
  { href: "/admin/hotel", label: "Dashboard" },
  { href: "/admin/hotel/bookings", label: "Bookings" },
  { href: "/admin/hotel/availability", label: "Availability" },
  { href: "/admin/hotel/rooms", label: "Rooms" },
  { href: "/admin/hotel/room-types", label: "Room Types", privileged: true },
  { href: "/admin/hotel/amenities", label: "Amenities", privileged: true },
  { href: "/admin/hotel/guests", label: "Guests" },
];

export function AdminNav() {
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const role = useAdminRole();
  const canManageTypes = role === "owner" || role === "admin";
  const isActive = (href: string) => href === "/admin" || href === "/admin/hotel"
    ? pathname === href
    : pathname.startsWith(href);
  const links = (onNavigate?: () => void) => {
    const renderLinks = (rows: typeof RESTAURANT_LINKS) => rows.map(({ href, label }) => (
      <Link
        key={href}
        href={href}
        onClick={onNavigate}
        aria-current={isActive(href) ? "page" : undefined}
        className={clsx(
          "flex min-h-11 items-center rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-accent",
          isActive(href) ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-soft hover:text-foreground",
        )}
      >
        {label}
      </Link>
    ));
    const hotelLinks = HOTEL_LINKS
      .filter(({ privileged }) => !privileged || canManageTypes)
      .map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          onClick={onNavigate}
          aria-current={isActive(href) ? "page" : undefined}
          className={clsx(
            "flex min-h-11 items-center rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-accent",
            isActive(href) ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-soft hover:text-foreground",
          )}
        >
          {label}
        </Link>
      ));

    return (
      <>
        {renderLinks(RESTAURANT_LINKS.filter(({ privileged }) => !privileged || canManageTypes))}
        <p className="px-3 pb-1 pt-5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Hotel</p>
        {hotelLinks}
      </>
    );
  };

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-border bg-card p-4 lg:flex">
        <Link href="/admin" className="mb-6 flex h-12 items-center px-3 font-serif text-lg font-semibold text-accent">
          Restaurant Admin
        </Link>
        <nav aria-label="Admin" className="flex-1 space-y-1 overflow-y-auto">{links()}</nav>
      </aside>
      <Button
        type="button"
        variant="outline"
        aria-label="Open admin navigation"
        className="fixed left-3 top-3 z-40 size-11 p-0 lg:hidden"
        onClick={() => dialog.current?.showModal()}
      >
        <Menu aria-hidden="true" />
      </Button>
      <dialog
        ref={dialog}
        aria-label="Admin navigation"
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current?.close();
        }}
        className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-72 max-w-[85vw] border-0 bg-card p-4 text-foreground shadow-xl backdrop:bg-black/40"
      >
        <div className="mb-6 flex h-12 items-center px-3 font-serif text-lg font-semibold text-accent">
          Restaurant Admin
        </div>
        <nav aria-label="Admin" className="space-y-1" onClick={(event) => {
          if (event.target instanceof HTMLElement && event.target.closest("a")) dialog.current?.close();
        }}>
          {links()}
        </nav>
        <form method="dialog" className="mt-4">
          <Button type="submit" variant="outline" full>Close navigation</Button>
        </form>
      </dialog>
    </>
  );
}
