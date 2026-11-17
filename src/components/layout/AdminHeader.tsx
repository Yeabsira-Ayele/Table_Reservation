"use client";

import { useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { MoonStar, SunMedium } from "lucide-react";
import { useApi } from "@/hooks/use-api";
import type { AuthUser } from "@/lib/authApi";
import { SignOutButton } from "@/components/admin/SignOutButton";

function subscribeToTheme(callback: () => void) {
  window.addEventListener("restaurant-theme-change", callback);
  return () => window.removeEventListener("restaurant-theme-change", callback);
}

function getTheme() {
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

const TITLES: Record<string, string> = {
  "/admin": "Dashboard",
  "/admin/hotel": "Hotel Dashboard",
  "/admin/hotel/bookings": "Hotel Bookings",
  "/admin/hotel/availability": "Hotel Availability",
  "/admin/hotel/rooms": "Hotel Rooms",
  "/admin/hotel/room-types": "Hotel Room Types",
  "/admin/hotel/amenities": "Hotel Amenities",
  "/admin/hotel/guests": "Hotel Guests",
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
  const theme = useSyncExternalStore(subscribeToTheme, getTheme, () => "light");
  const title = TITLES[pathname] ?? (pathname.startsWith("/admin/hotel/bookings/")
    ? "Hotel Booking Details"
    : pathname.startsWith("/admin/hotel/guests/")
      ? "Hotel Guest Profile"
      : "Admin");

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", nextTheme);
    document.documentElement.style.colorScheme = nextTheme;
    try {
      localStorage.setItem("restaurant-theme", nextTheme);
    } catch {
      // Theme changes still apply for this page when storage is unavailable.
    }
    window.dispatchEvent(new Event("restaurant-theme-change"));
  };

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-border bg-card/90 px-4 pl-16 backdrop-blur sm:px-6 sm:pl-16 lg:px-8">
      <div>
        <h1 className="font-serif text-xl font-semibold">{title}</h1>
        {user.data ? <p className="text-xs text-muted-foreground">{user.data.name}</p> : user.error ? <p className="text-xs text-danger" title={user.error}>Account details unavailable</p> : null}
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          aria-pressed={theme === "dark"}
          onClick={toggleTheme}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background/80 text-foreground transition hover:bg-accent/10"
        >
          {theme === "dark" ? <SunMedium className="h-4 w-4" /> : <MoonStar className="h-4 w-4" />}
        </button>
        <SignOutButton />
      </div>
    </header>
  );
}
