import { afterEach, describe, expect, it, vi } from "vitest";
import {
  defaultHotelStay,
  hotelStayHref,
  hotelStayNights,
  normalizeHotelStay,
  preserveHotelSearch,
} from "./hotelPublicUtils";

describe("public hotel stay helpers", () => {
  afterEach(() => vi.useRealTimers());

  it("defaults check-in to tomorrow and check-out to the following night", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-17T12:00:00.000Z"));

    expect(defaultHotelStay()).toMatchObject({
      checkIn: "2026-11-18",
      checkOut: "2026-11-19",
      adults: 2,
      children: 0,
    });
  });

  it("normalizes past dates, invalid ranges, and room counts beyond the booking limit", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-17T12:00:00.000Z"));

    expect(normalizeHotelStay({
      checkIn: "2026-11-16",
      checkOut: "2026-11-15",
      adults: "2",
      children: "1",
      roomCount: "6",
    })).toMatchObject({
      checkIn: "2026-11-18",
      checkOut: "2026-11-19",
      adults: 2,
      children: 1,
      roomCount: 1,
    });
  });

  it("computes night count and preserves dates and guest counts in room links", () => {
    const stay = {
      checkIn: "2026-11-20",
      checkOut: "2026-11-23",
      adults: 3,
      children: 1,
      roomCount: 2,
    };

    expect(hotelStayNights(stay)).toBe(3);
    const url = new URL(hotelStayHref("/rooms/example", stay), "https://example.test");
    expect(url.pathname).toBe("/rooms/example");
    expect(url.searchParams.get("checkIn")).toBe(stay.checkIn);
    expect(url.searchParams.get("checkOut")).toBe(stay.checkOut);
    expect(url.searchParams.get("adults")).toBe("3");
    expect(url.searchParams.get("children")).toBe("1");
    expect(url.searchParams.get("roomCount")).toBe("2");

    const menuUrl = new URL(hotelStayHref("/#menu", stay), "https://example.test");
    expect(menuUrl.pathname).toBe("/");
    expect(menuUrl.hash).toBe("#menu");
    expect(menuUrl.searchParams.get("checkIn")).toBe(stay.checkIn);

    const preservedUrl = new URL(
      preserveHotelSearch("/#menu", "?checkIn=2026-11-20&checkOut=2026-11-23&adults=3&children=1&roomCount=2&ignored=x"),
      "https://example.test",
    );
    expect(preservedUrl.hash).toBe("#menu");
    expect(preservedUrl.searchParams.has("ignored")).toBe(false);
    expect(preservedUrl.searchParams.get("adults")).toBe("3");
  });
});
