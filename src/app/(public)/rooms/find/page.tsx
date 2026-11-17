import type { Metadata } from "next";
import { HotelFindBooking } from "@/components/hotel-public/HotelFindBooking";

type SearchParams = Record<string, string | string[] | undefined>;

export const instant = false;

export const metadata: Metadata = {
  title: "Find my booking",
  description: "Look up your hotel booking with its reference and the phone number used to book.",
  robots: { index: false, follow: false },
};

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

export default async function FindHotelBookingPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  return <HotelFindBooking initialReference={first(params.reference)} />;
}
