import { todayInRestaurant } from "@/lib/bookingTime";
import { isValidHotelDateRange } from "@/lib/hotelFormat";

export const MAX_PUBLIC_HOTEL_ROOMS = 5;

export interface HotelPublicStay {
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  roomCount: number;
}

function isDateOnly(value: string | undefined): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function addHotelNights(date: string, nights: number): string {
  const result = new Date(`${date}T00:00:00.000Z`);
  result.setUTCDate(result.getUTCDate() + nights);
  return result.toISOString().slice(0, 10);
}

export function defaultHotelStay(): HotelPublicStay {
  return defaultHotelStayFrom(todayInRestaurant());
}

export function defaultHotelStayFrom(today: string): HotelPublicStay {
  const checkIn = addHotelNights(today, 1);
  return { checkIn, checkOut: addHotelNights(checkIn, 1), adults: 2, children: 0, roomCount: 1 };
}

export function normalizeHotelStay(params: Record<string, string | undefined>): HotelPublicStay {
  const defaults = defaultHotelStay();
  const today = todayInRestaurant();
  const checkIn = isDateOnly(params.checkIn) && params.checkIn >= today ? params.checkIn : defaults.checkIn;
  const checkOut = isDateOnly(params.checkOut) && params.checkOut > checkIn
    ? params.checkOut
    : addHotelNights(checkIn, 1);
  const adults = Number(params.adults);
  const children = Number(params.children);
  const roomCount = Number(params.roomCount);
  return {
    checkIn,
    checkOut,
    adults: Number.isInteger(adults) && adults >= 1 ? adults : defaults.adults,
    children: Number.isInteger(children) && children >= 0 ? children : defaults.children,
    roomCount: Number.isInteger(roomCount) && roomCount >= 1 && roomCount <= MAX_PUBLIC_HOTEL_ROOMS
      ? roomCount
      : 1,
  };
}

export function hotelStayNights(stay: Pick<HotelPublicStay, "checkIn" | "checkOut">): number {
  if (!isValidHotelDateRange(stay.checkIn, stay.checkOut)) return 0;
  return Math.round(
    (new Date(`${stay.checkOut}T00:00:00.000Z`).getTime() -
      new Date(`${stay.checkIn}T00:00:00.000Z`).getTime()) / 86_400_000,
  );
}

export function hotelStayQuery(stay: HotelPublicStay): string {
  const query = new URLSearchParams({
    checkIn: stay.checkIn,
    checkOut: stay.checkOut,
    adults: String(stay.adults),
    children: String(stay.children),
    roomCount: String(stay.roomCount),
  });
  return `?${query.toString()}`;
}

export function hotelStayHref(path: string, stay: HotelPublicStay): string {
  const [pathname, hash] = path.split("#");
  return `${pathname}${hotelStayQuery(stay)}${hash ? `#${hash}` : ""}`;
}

export function preserveHotelSearch(path: string, search: string): string {
  const [pathname, hash] = path.split("#");
  const current = new URLSearchParams(search);
  const query = new URLSearchParams();
  ["checkIn", "checkOut", "adults", "children", "roomCount"].forEach((key) => {
    const value = current.get(key);
    if (value) query.set(key, value);
  });
  const serialized = query.toString();
  return `${pathname}${serialized ? `?${serialized}` : ""}${hash ? `#${hash}` : ""}`;
}
