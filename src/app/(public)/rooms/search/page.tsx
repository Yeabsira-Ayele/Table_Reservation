import type { Metadata } from "next";
import { connection } from "next/server";
import { HotelSearchResults } from "@/components/hotel-public/HotelSearchResults";
import { normalizeHotelStay } from "@/lib/hotelPublicUtils";
import { publicHotelApi, type PublicHotelRoomType } from "@/lib/publicHotelApi";

export const instant = false;

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export const metadata: Metadata = {
  title: "Available rooms",
  description: "Find hotel rooms available for your travel dates.",
};

export default async function RoomSearchPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await connection();
  const params = await searchParams;
  const stay = normalizeHotelStay({
    checkIn: first(params.checkIn),
    checkOut: first(params.checkOut),
    adults: first(params.adults),
    children: first(params.children),
    roomCount: first(params.roomCount),
  });
  let initialRoomTypes: PublicHotelRoomType[] | null = null;
  try {
    initialRoomTypes = await publicHotelApi.getRoomTypes();
  } catch {
    initialRoomTypes = null;
  }
  return <HotelSearchResults initialStay={stay} initialRoomTypes={initialRoomTypes} />;
}
