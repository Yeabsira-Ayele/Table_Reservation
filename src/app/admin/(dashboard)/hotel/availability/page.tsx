import type { Metadata } from "next";
import { HotelAvailabilityView } from "@/components/admin/hotel/HotelAvailabilityView";

export const instant = false;
export const metadata: Metadata = { title: "Hotel Availability · Admin" };

export default function HotelAvailabilityPage() {
  return <><h1 className="mb-6 font-serif text-2xl font-semibold">Hotel Availability</h1><HotelAvailabilityView /></>;
}
