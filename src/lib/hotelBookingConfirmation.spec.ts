import { describe, expect, it } from "vitest";
import { parseHotelBookingConfirmation } from "./hotelBookingConfirmation";

describe("hotel booking confirmation", () => {
  const confirmation = {
    expiresAt: Date.now() + 60_000,
    confirmation: {
      booking: {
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
      },
      adults: 2,
      children: 0,
      guestName: "Guest",
      guestPhone: "+251911000000",
      guestEmail: null,
      roomType: {
        id: "type-id",
        name: "Standard",
        basePrice: "250.00",
        coverImage: null,
      },
    },
  };

  it("parses a complete confirmed booking and guest contact details", () => {
    expect(parseHotelBookingConfirmation(JSON.stringify(confirmation))).toMatchObject({
      booking: { bookingReference: "HTL-123", status: "confirmed" },
      guestName: "Guest",
      guestPhone: "+251911000000",
    });
  });

  it("does not display a pending booking as a confirmation", () => {
    const pending = {
      ...confirmation,
      confirmation: {
        ...confirmation.confirmation,
        booking: { ...confirmation.confirmation.booking, status: "pending" },
      },
    };

    expect(parseHotelBookingConfirmation(JSON.stringify(pending))).toBeNull();
  });
});
