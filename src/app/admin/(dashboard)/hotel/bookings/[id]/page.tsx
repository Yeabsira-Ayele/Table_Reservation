import type { Metadata } from "next";
import { HotelBookingDetailView } from "@/components/admin/hotel/HotelBookingDetailView";

export const instant = false;
export const metadata: Metadata = { title: "Hotel Booking · Admin" };

export default async function HotelBookingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <><h1 className="mb-6 font-serif text-2xl font-semibold">Hotel Booking</h1><HotelBookingDetailView id={id} /></>;
}
