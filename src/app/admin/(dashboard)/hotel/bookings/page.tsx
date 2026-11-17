import type { Metadata } from "next";
import { HotelBookingsView } from "@/components/admin/hotel/HotelBookingsView";

export const instant = false;
export const metadata: Metadata = { title: "Hotel Bookings · Admin" };

export default function HotelBookingsPage() {
  return <><h1 className="mb-6 font-serif text-2xl font-semibold">Hotel Bookings</h1><HotelBookingsView /></>;
}
