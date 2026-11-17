import type { Metadata } from "next";
import { HotelGuestsView } from "@/components/admin/hotel/HotelGuestsView";

export const instant = false;
export const metadata: Metadata = { title: "Hotel Guests · Admin" };

export default function HotelGuestsPage() {
  return <><h1 className="mb-6 font-serif text-2xl font-semibold">Hotel Guests</h1><HotelGuestsView /></>;
}
