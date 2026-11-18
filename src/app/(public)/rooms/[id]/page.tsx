import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { HotelRoomDetail } from "@/components/hotel-public/HotelRoomDetail";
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

async function getRoomType(id: string) {
  return publicHotelApi.getRoomType(id);
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  try {
    const roomType = await getRoomType(id);
    const description = roomType.description?.trim() ||
      `Explore the ${roomType.name} at our hotel, including its amenities, capacity and nightly rate.`;
    return {
      title: `${roomType.name} | Rooms`,
      description,
      openGraph: {
        title: roomType.name,
        description,
        ...(roomType.coverImage?.url ? { images: [{ url: roomType.coverImage.url }] } : {}),
      },
    };
  } catch {
    return { title: "Hotel room", description: "Explore hotel rooms and plan your stay." };
  }
}

export default async function RoomTypePage({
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
    roomType = await getRoomType(id);
  } catch (cause) {
    if (cause instanceof ApiError && cause.status === 404) notFound();
    loadError = cause;
  }
  if (loadError) return <div className={hotelPageClass}><HotelPublicError title="This room could not be loaded" error={humanizeApiError(loadError)} /></div>;
  if (!roomType) notFound();

  let suggested: PublicHotelRoomType[] = [];
  try {
    suggested = (await publicHotelApi.getRoomTypes()).filter((item) => item.id !== roomType.id);
  } catch {
    suggested = [];
  }
  const stay = normalizeHotelStay({
    checkIn: first(paramsData.checkIn),
    checkOut: first(paramsData.checkOut),
    adults: first(paramsData.adults),
    children: first(paramsData.children),
    roomCount: first(paramsData.roomCount),
  });
  return <HotelRoomDetail roomType={roomType} suggested={suggested.slice(0, 3)} initialStay={stay} />;
}
