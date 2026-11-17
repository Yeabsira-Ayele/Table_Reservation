import type { Metadata } from "next";
import { HotelDashboardView } from "@/components/admin/hotel/HotelDashboardView";

export const instant = false;
export const metadata: Metadata = { title: "Hotel Dashboard · Admin" };

export default function HotelDashboardPage() {
  return <><h1 className="mb-6 font-serif text-2xl font-semibold">Hotel Dashboard</h1><HotelDashboardView /></>;
}
