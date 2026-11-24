import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { apiMock } = vi.hoisted(() => ({ apiMock: vi.fn() }));
vi.mock("@/lib/api", () => ({ api: apiMock }));

import { isPublicHotelBookingResult, publicHotelApi } from "./publicHotelApi";

describe("public hotel booking API", () => {
  beforeEach(() => {
    apiMock.mockReset();
    apiMock.mockResolvedValue({});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("caches public room metadata on the server and keeps availability live", async () => {
    await publicHotelApi.getRoomTypes();
    await publicHotelApi.getRoomType("room-type/id");
    await publicHotelApi.searchAvailability({
      checkIn: "2026-11-20",
      checkOut: "2026-11-21",
      adults: 2,
      children: 0,
    });

    const cache = { next: { revalidate: 60, tags: ["public:hotel-room-types"] } };
    expect(apiMock).toHaveBeenNthCalledWith(1, "/hotel/room-types", cache);
    expect(apiMock).toHaveBeenNthCalledWith(
      2,
      "/hotel/room-types/room-type%2Fid",
      cache,
    );
    expect(apiMock).toHaveBeenNthCalledWith(3, "/hotel/availability", {
      method: "POST",
      body: JSON.stringify({
        checkIn: "2026-11-20",
        checkOut: "2026-11-21",
        adults: 2,
        children: 0,
      }),
      cache: "no-store",
    });
  });

  it("keeps browser room type refreshes uncached", async () => {
    vi.stubGlobal("window", {});

    await publicHotelApi.getRoomTypes();

    expect(apiMock).toHaveBeenCalledWith("/hotel/room-types", { cache: "no-store" });
  });

  it("uses the public booking endpoints for create, lookup, and cancellation", async () => {
    const identity = { bookingReference: "HTL-123", phone: "+251911000000" };
    const booking = {
      roomTypeId: "type-id",
      roomCount: 2,
      checkInDate: "2026-11-20",
      checkOutDate: "2026-11-22",
      adults: 3,
      children: 1,
      customer: { name: "Guest", phone: identity.phone },
    };

    await publicHotelApi.createBooking(booking);
    await publicHotelApi.lookupBooking(identity);
    await publicHotelApi.cancelBooking(identity);

    expect(apiMock).toHaveBeenNthCalledWith(1, "/hotel/bookings", {
      method: "POST",
      body: JSON.stringify(booking),
    });
    expect(apiMock).toHaveBeenNthCalledWith(2, "/hotel/bookings/lookup", {
      method: "POST",
      body: JSON.stringify(identity),
    });
    expect(apiMock).toHaveBeenNthCalledWith(3, "/hotel/bookings/cancel", {
      method: "POST",
      body: JSON.stringify(identity),
    });
  });

  it("accepts only complete confirmed booking responses", () => {
    const confirmed = {
      bookingReference: "HTL-123",
      checkInDate: "2026-11-20",
      checkOutDate: "2026-11-22",
      status: "confirmed",
      adults: 2,
      children: 0,
      customer: { name: "Guest", phone: "+251911000000", email: null },
      roomType: { name: "Standard" },
      roomCount: 1,
      totalAmount: "500.00",
      rooms: [{ roomType: { name: "Standard" }, nightlyRate: "250.00" }],
    };

    expect(isPublicHotelBookingResult(confirmed)).toBe(true);
    expect(isPublicHotelBookingResult({ ...confirmed, status: "pending" })).toBe(false);
    expect(isPublicHotelBookingResult({ ...confirmed, bookingReference: "" })).toBe(false);
  });
});
