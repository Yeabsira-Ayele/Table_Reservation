import type { Metadata } from "next";
import { HotelAmenitiesView } from "@/components/admin/hotel/HotelAmenitiesView";

export const instant = false;
export const metadata: Metadata = { title: "Hotel Amenities · Admin" };

export default function HotelAmenitiesPage() {
  return <><h1 className="mb-6 font-serif text-2xl font-semibold">Hotel Amenities</h1><HotelAmenitiesView /></>;
}
