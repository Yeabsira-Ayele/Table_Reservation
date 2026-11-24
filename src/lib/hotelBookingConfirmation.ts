import type { PublicHotelBookingResult, PublicHotelRoomType } from "@/lib/publicHotelApi";

const STORAGE_KEY = "hotel-booking-confirmation";
const MAX_AGE_MS = 15 * 60 * 1000;
const STORAGE_ERROR = "__hotel_booking_confirmation_storage_error__";

export interface HotelBookingConfirmationData {
  booking: PublicHotelBookingResult;
  adults: number;
  children: number;
  guestName: string;
  guestPhone: string;
  guestEmail: string | null;
  roomType: Pick<PublicHotelRoomType, "id" | "name" | "basePrice" | "coverImage">;
}

interface StoredConfirmation {
  expiresAt: number;
  confirmation: HotelBookingConfirmationData;
}

export function saveHotelBookingConfirmation(
  confirmation: HotelBookingConfirmationData,
): void {
  const value: StoredConfirmation = {
    expiresAt: Date.now() + MAX_AGE_MS,
    confirmation,
  };
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  window.dispatchEvent(new Event("hotel-booking-confirmation-change"));
}

export function getHotelBookingConfirmationSnapshot(): string | null {
  try {
    return sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return STORAGE_ERROR;
  }
}

export function subscribeToHotelBookingConfirmation(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  window.addEventListener("hotel-booking-confirmation-change", onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener("hotel-booking-confirmation-change", onChange);
  };
}

export function parseHotelBookingConfirmation(
  serialized: string | null,
): HotelBookingConfirmationData | null {
  if (serialized === STORAGE_ERROR) {
    throw new Error("Booking confirmation storage is unavailable.");
  }
  if (!serialized) return null;

  let value: unknown;
  try {
    value = JSON.parse(serialized);
  } catch {
    return null;
  }
  if (!value || typeof value !== "object") return null;

  const stored = value as Partial<StoredConfirmation>;
  const confirmation = stored.confirmation;
  const booking = confirmation?.booking;
  if (
    typeof stored.expiresAt !== "number" ||
    stored.expiresAt <= Date.now() ||
    !booking ||
    typeof booking.bookingReference !== "string" ||
    typeof booking.checkInDate !== "string" ||
    typeof booking.checkOutDate !== "string" ||
    booking.status !== "confirmed" ||
    !Number.isInteger(booking.roomCount) ||
    !Array.isArray(booking.rooms) ||
    booking.rooms.length !== booking.roomCount ||
    !booking.rooms.every((room) =>
      room !== null &&
      typeof room === "object" &&
      typeof room.roomType?.name === "string" &&
      typeof room.nightlyRate === "string",
    ) ||
    (booking.totalAmount !== null && typeof booking.totalAmount !== "string") ||
    !booking.roomType ||
    typeof booking.roomType.name !== "string" ||
    typeof confirmation.adults !== "number" ||
    typeof confirmation.children !== "number" ||
    typeof confirmation.guestName !== "string" ||
    typeof confirmation.guestPhone !== "string" ||
    (confirmation.guestEmail !== null && typeof confirmation.guestEmail !== "string") ||
    !confirmation.roomType ||
    typeof confirmation.roomType.id !== "string" ||
    typeof confirmation.roomType.name !== "string" ||
    typeof confirmation.roomType.basePrice !== "string" ||
    (confirmation.roomType.coverImage !== null &&
      typeof confirmation.roomType.coverImage?.url !== "string")
  ) {
    return null;
  }
  return confirmation;
}
