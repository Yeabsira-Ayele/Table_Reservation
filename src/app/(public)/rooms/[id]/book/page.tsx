import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { HotelCheckoutForm } from "@/components/hotel-public/HotelCheckoutForm";
import { HotelPublicError } from "@/components/hotel-public/HotelPublicShared";
import { hotelPageClass } from "@/components/hotel-public/hotelPublicStyles";
import { ApiError, humanizeApiError } from "@/lib/api";
import { normalizeHotelStay } from "@/lib/hotelPublicUtils";
import { publicHotelApi, type PublicHotelRoomType } from "@/lib/publicHotelApi";

export const instant = false;

type Params = Promise<{ id: string }>;
type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  try {
    const roomType = await publicHotelApi.getRoomType(id);
    return {
      title: `Book ${roomType.name} | Hotel`,
      description: `Request a stay in the ${roomType.name}. No account needed.`,
      openGraph: { images: roomType.coverImage?.url ? [{ url: roomType.coverImage.url }] : [] },
    };
  } catch {
    return { title: "Book a room", description: "Request a hotel stay." };
  }
}

export default async function HotelBookingPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Promise<SearchParams>;
}) {
  await connection();
  const [{ id }, paramsData] = await Promise.all([params, searchParams]);
  let roomType: PublicHotelRoomType | null = null;
  let loadError: unknown = null;
  try {
    roomType = await publicHotelApi.getRoomType(id);
  } catch (cause) {
    if (cause instanceof ApiError && cause.status === 404) notFound();
    loadError = cause;
  }
  if (loadError) return <div className={hotelPageClass}><HotelPublicError title="Booking details could not be loaded" error={humanizeApiError(loadError)} /></div>;
  if (!roomType) notFound();
  const stay = normalizeHotelStay({
    checkIn: first(paramsData.checkIn),
    checkOut: first(paramsData.checkOut),
    adults: first(paramsData.adults),
    children: first(paramsData.children),
    roomCount: first(paramsData.roomCount),
  });
  return <HotelCheckoutForm roomType={roomType} initialStay={stay} />;
}
