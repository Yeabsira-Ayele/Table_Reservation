import type { Metadata } from "next";
import { connection } from "next/server";
import { HotelRoomsListing } from "@/components/hotel-public/HotelRoomsListing";
import { normalizeHotelStay } from "@/lib/hotelPublicUtils";
import { publicHotelApi, type PublicHotelRoomType } from "@/lib/publicHotelApi";

export const instant = false;

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export const metadata: Metadata = {
  title: "Rooms",
  description: "Explore hotel rooms, amenities, rates and availability for your stay.",
};

export default async function RoomsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await connection();
  const params = await searchParams;
  const checkIn = first(params.checkIn);
  const checkOut = first(params.checkOut);
  const initialStay = normalizeHotelStay({
    checkIn,
    checkOut,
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
  return <HotelRoomsListing
    initialStay={initialStay}
    hasInitialSearch={Boolean(checkIn && checkOut)}
    initialRoomTypes={initialRoomTypes}
  />;
}
