import { beforeEach, describe, expect, it, vi } from "vitest";

const { apiMock } = vi.hoisted(() => ({ apiMock: vi.fn() }));
vi.mock("@/lib/api", () => ({ api: apiMock }));

import {
  collectPublicImageSources,
  prewarmCloudinaryImages,
} from "./publicImagePrewarm";
import type { PublicFoodItem } from "./contentApi";
import type { PublicHotelRoomType } from "./publicHotelApi";

const cloudinaryUrl = (name: string) =>
  `https://res.cloudinary.com/demo/image/upload/v123456/restaurant/${name}.jpg`;

function roomType(id: string, url: string): PublicHotelRoomType {
  const image = { id: `${id}-image`, url, sortOrder: 0 };
  return {
    id,
    name: id,
    description: null,
    capacity: { maxAdults: 2, maxChildren: 1 },
    basePrice: "100.00",
    coverImage: image,
    images: [image],
    amenities: [],
  };
}

describe("public image pre-warming", () => {
  beforeEach(() => {
    apiMock.mockReset();
  });

  it("collects only initially visible menu and room images and deduplicates URLs", async () => {
    const sharedUrl = cloudinaryUrl("shared");
    const items: PublicFoodItem[] = [
      { food_id: 1, name: "First", description: null, photo_url: sharedUrl, price: "1", sort_order: 0, category: { category_id: 4, name: "A" } },
      { food_id: 2, name: "Second", description: null, photo_url: cloudinaryUrl("second"), price: "1", sort_order: 1, category: { category_id: 4, name: "A" } },
      { food_id: 3, name: "External", description: null, photo_url: "https://evil.test/image.jpg", price: "1", sort_order: 2, category: { category_id: 4, name: "A" } },
      { food_id: 4, name: "Later", description: null, photo_url: cloudinaryUrl("later"), price: "1", sort_order: 3, category: { category_id: 4, name: "A" } },
      { food_id: 5, name: "Other", description: null, photo_url: cloudinaryUrl("other"), price: "1", sort_order: 0, category: { category_id: 7, name: "B" } },
    ];
    const rooms = [
      roomType("room-1", sharedUrl),
      roomType("room-2", cloudinaryUrl("room-2")),
      roomType("room-3", cloudinaryUrl("room-3")),
      roomType("room-4", cloudinaryUrl("room-4")),
    ];
    apiMock.mockImplementation(async (path: string) => {
      if (path === "/food-categories?limit=1") return [{ category_id: 4, name: "A" }];
      if (path === "/food-items?categoryId=4&limit=3") return items.slice(0, 3);
      if (path === "/hotel/room-types?limit=3") return rooms.slice(0, 3);
      throw new Error("Unexpected public-content request");
    });

    const result = await collectPublicImageSources(
      ["public:menu", "public:hotel-room-types"],
    );

    expect(result.sources.map(({ url }) => url)).toEqual([
      sharedUrl,
      cloudinaryUrl("second"),
      cloudinaryUrl("room-2"),
      cloudinaryUrl("room-3"),
    ]);
    expect(result.sources[0].widths).toEqual(expect.arrayContaining([640, 828, 1200]));
    expect(result.sources).not.toContainEqual(expect.objectContaining({ url: cloudinaryUrl("third") }));
    expect(result.sources).not.toContainEqual(expect.objectContaining({ url: cloudinaryUrl("later") }));
    expect(result.sources).not.toContainEqual(expect.objectContaining({ url: cloudinaryUrl("room-4") }));
    expect(result.skipped).toBe(1);
  });

  it("uses only the current public images for a changed room type", async () => {
    const currentImage = cloudinaryUrl("remaining");
    apiMock.mockImplementation(async (path: string) =>
      path === "/hotel/room-types?limit=3" ? [] : roomType("room-id", currentImage),
    );

    const result = await collectPublicImageSources(
      ["public:hotel-room-types"],
      [{ type: "hotel-room-type", id: "room-id" }],
    );

    expect(result.sources.map(({ url }) => url)).toContain(currentImage);
    expect(result.sources.map(({ url }) => url)).not.toContain(cloudinaryUrl("deleted"));
    expect(apiMock).toHaveBeenCalledWith(
      "/hotel/room-types/room-id",
      expect.objectContaining({ cache: "no-store" }),
    );
  });

  it("deduplicates optimized variants and drains successful response bodies", async () => {
    let active = 0;
    let maximumActive = 0;
    const fetcher = vi.fn(async () => {
      active += 1;
      maximumActive = Math.max(maximumActive, active);
      await new Promise((resolve) => setTimeout(resolve, 1));
      active -= 1;
      return new Response(new Uint8Array([1, 2, 3]), { status: 200 });
    });

    const report = await prewarmCloudinaryImages([
      { url: cloudinaryUrl("same"), widths: [640, 640] },
      { url: cloudinaryUrl("same"), widths: [640] },
      { url: cloudinaryUrl("second"), widths: [640] },
      { url: cloudinaryUrl("third"), widths: [640] },
      { url: cloudinaryUrl("fourth"), widths: [640] },
    ], fetcher);

    expect(report).toMatchObject({ attempted: 8, succeeded: 8, failed: 0 });
    expect(fetcher).toHaveBeenCalledTimes(8);
    expect(maximumActive).toBeLessThanOrEqual(3);
    expect(maximumActive).toBeGreaterThan(1);
    expect(fetcher).toHaveBeenCalledWith(
      expect.stringContaining("/f_auto,q_90,w_640,c_limit/"),
      expect.objectContaining({
        method: "GET",
        headers: { Accept: "image/avif,image/webp,image/*,*/*;q=0.8" },
      }),
    );
  });

  it("counts failed requests without retrying and skips untrusted sources", async () => {
    const fetcher = vi.fn()
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValue(new Response(null, { status: 200 }));

    const report = await prewarmCloudinaryImages([
      { url: cloudinaryUrl("trusted"), widths: [640] },
      { url: "https://attacker.test/image.jpg", widths: [640] },
    ], fetcher);

    expect(report).toMatchObject({ attempted: 2, succeeded: 1, failed: 1, skipped: 1 });
    expect(fetcher).toHaveBeenCalledTimes(2);
  });
});
