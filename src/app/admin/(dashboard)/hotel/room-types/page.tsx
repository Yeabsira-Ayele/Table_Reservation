import type { Metadata } from "next";
import { HotelRoomTypesView } from "@/components/admin/hotel/HotelRoomTypesView";

export const instant = false;
export const metadata: Metadata = { title: "Hotel Room Types · Admin" };

export default function HotelRoomTypesPage() {
  return <><h1 className="mb-6 font-serif text-2xl font-semibold">Hotel Room Types</h1><HotelRoomTypesView /></>;
}
