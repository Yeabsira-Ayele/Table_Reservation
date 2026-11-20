import { api } from "@/lib/api";
import { PUBLIC_CACHE_TAGS } from "@/lib/publicCacheTags";

export interface PublicHotelAmenity {
  id: string;
  name: string;
  icon: string | null;
}

export interface PublicHotelImage {
  id: string;
  url: string;
  sortOrder: number;
}

export interface PublicHotelRoomType {
  id: string;
  name: string;
  description: string | null;
  capacity: { maxAdults: number; maxChildren: number };
  basePrice: string;
  coverImage: PublicHotelImage | null;
  images?: PublicHotelImage[];
  amenities: PublicHotelAmenity[];
}

export interface PublicHotelAvailabilityRoomType {
  id: string;
  name: string;
  description: string | null;
  maxAdults: number;
  maxChildren: number;
  basePrice: string;
  totalPrice: string;
  availableCount: number;
  amenities: PublicHotelAmenity[];
}

export interface PublicHotelAvailabilityRequest {
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  amenityIds?: string[];
}

export interface PublicHotelBookingRequest {
  roomTypeId: string;
  roomCount: number;
  checkInDate: string;
  checkOutDate: string;
  adults: number;
  children: number;
  customer: { name: string; phone: string; email?: string | null };
  specialRequests?: string | null;
}

export interface PublicHotelBookingResult {
  bookingReference: string;
  checkInDate: string;
  checkOutDate: string;
  status: "pending" | "confirmed";
  roomType: { name: string };
  roomCount: number;
  totalAmount: string | null;
  rooms: Array<{ roomType: { name: string }; nightlyRate: string }>;
}

export interface PublicHotelBookingIdentityRequest {
  bookingReference: string;
  phone: string;
}

export interface PublicHotelBookingSummary {
  bookingReference: string;
  checkInDate: string;
  checkOutDate: string;
  adults: number;
  children: number;
  status: "pending" | "confirmed" | "checked_in" | "checked_out" | "cancelled" | "no_show";
  totalAmount: string | null;
  canCancel: boolean;
  customer: { name: string };
  rooms: Array<{ roomType: { name: string }; nightlyRate: string }>;
}

function amenityQuery(amenityIds?: string[]) {
  if (!amenityIds?.length) return "";
  const query = new URLSearchParams({ amenityIds: amenityIds.join(",") });
  return `?${query.toString()}`;
}

function roomTypeCacheOptions() {
  return typeof window === "undefined"
    ? { next: { revalidate: 60, tags: [PUBLIC_CACHE_TAGS.hotelRoomTypes] } }
    : { cache: "no-store" as const };
}

export const publicHotelApi = {
  getRoomTypes: (amenityIds?: string[]) =>
    api<PublicHotelRoomType[]>(`/hotel/room-types${amenityQuery(amenityIds)}`, roomTypeCacheOptions()),
  getRoomType: (id: string) =>
    api<PublicHotelRoomType>(`/hotel/room-types/${encodeURIComponent(id)}`, roomTypeCacheOptions()),
  searchAvailability: (body: PublicHotelAvailabilityRequest) =>
    api<PublicHotelAvailabilityRoomType[]>("/hotel/availability", {
      method: "POST",
      body: JSON.stringify(body),
      cache: "no-store",
    }),
  createBooking: (body: PublicHotelBookingRequest) =>
    api<PublicHotelBookingResult>("/hotel/bookings", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  lookupBooking: (body: PublicHotelBookingIdentityRequest) =>
    api<PublicHotelBookingSummary>("/hotel/bookings/lookup", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  cancelBooking: (body: PublicHotelBookingIdentityRequest) =>
    api<PublicHotelBookingSummary>("/hotel/bookings/cancel", {
      method: "POST",
      body: JSON.stringify(body),
    }),
};
