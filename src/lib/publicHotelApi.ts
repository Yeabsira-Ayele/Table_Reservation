import { api } from "@/lib/api";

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
  status: "pending";
  roomType: { name: string };
  roomCount: number;
  totalAmount: string | null;
}

function amenityQuery(amenityIds?: string[]) {
  if (!amenityIds?.length) return "";
  const query = new URLSearchParams({ amenityIds: amenityIds.join(",") });
  return `?${query.toString()}`;
}

export const publicHotelApi = {
  getRoomTypes: (amenityIds?: string[]) =>
    api<PublicHotelRoomType[]>(`/hotel/room-types${amenityQuery(amenityIds)}`),
  getRoomType: (id: string) => api<PublicHotelRoomType>(`/hotel/room-types/${encodeURIComponent(id)}`),
  searchAvailability: (body: PublicHotelAvailabilityRequest) =>
    api<PublicHotelAvailabilityRoomType[]>("/hotel/availability", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  createBooking: (body: PublicHotelBookingRequest) =>
    api<PublicHotelBookingResult>("/hotel/bookings", {
      method: "POST",
      body: JSON.stringify(body),
    }),
};
