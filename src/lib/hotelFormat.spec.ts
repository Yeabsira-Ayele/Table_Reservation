import { describe, expect, it } from "vitest";
import { formatHotelMoney, isValidHotelDateRange } from "./hotelFormat";

describe("hotel shared formatting", () => {
  it("formats finite values as Ethiopian birr with two decimals", () => {
    expect(formatHotelMoney(75)).toMatch(/75\.00 ETB$/);
    expect(formatHotelMoney("12.5")).toMatch(/12\.50 ETB$/);
    expect(formatHotelMoney("invalid")).toBe("—");
  });

  it("requires a valid date-only range with checkout after check-in", () => {
    expect(isValidHotelDateRange("2026-12-01", "2026-12-02")).toBe(true);
    expect(isValidHotelDateRange("2026-12-01", "2026-12-01")).toBe(false);
    expect(isValidHotelDateRange("2026-12-02", "2026-12-01")).toBe(false);
    expect(isValidHotelDateRange("2026-12-01", "not-a-date")).toBe(false);
  });
});
