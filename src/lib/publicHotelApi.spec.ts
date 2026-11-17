import { beforeEach, describe, expect, it, vi } from "vitest";

const { apiMock } = vi.hoisted(() => ({ apiMock: vi.fn() }));
vi.mock("@/lib/api", () => ({ api: apiMock }));

import { publicHotelApi } from "./publicHotelApi";

describe("public hotel booking API", () => {
  beforeEach(() => {
    apiMock.mockReset();
    apiMock.mockResolvedValue({});
  });

  it("reads public room data without caching", async () => {
    await publicHotelApi.getRoomTypes();
    await publicHotelApi.getRoomType("room-type/id");

    expect(apiMock).toHaveBeenNthCalledWith(1, "/hotel/room-types", { cache: "no-store" });
    expect(apiMock).toHaveBeenNthCalledWith(
      2,
      "/hotel/room-types/room-type%2Fid",
      { cache: "no-store" },
    );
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
});
