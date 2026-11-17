import type { Metadata } from "next";
import { HotelGuestProfileView } from "@/components/admin/hotel/HotelGuestProfileView";

export const instant = false;
export const metadata: Metadata = { title: "Hotel Guest Profile · Admin" };

export default async function HotelGuestProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <><h1 className="mb-6 font-serif text-2xl font-semibold">Hotel Guest Profile</h1><HotelGuestProfileView id={id} /></>;
}
