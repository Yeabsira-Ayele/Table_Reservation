import type { Metadata } from "next";
import { HotelRoomsView } from "@/components/admin/hotel/HotelRoomsView";

export const instant = false;
export const metadata: Metadata = { title: "Hotel Rooms · Admin" };

export default function HotelRoomsPage() {
  return <><h1 className="mb-6 font-serif text-2xl font-semibold">Hotel Rooms</h1><HotelRoomsView /></>;
}
