import { describe, expect, it } from "vitest";
import {
  cloudinaryImageUrl,
  isTrustedCloudinaryImageUrl,
} from "./cloudinaryImageLoader";

describe("Cloudinary image loader", () => {
  const source =
    "https://res.cloudinary.com/demo/image/upload/v123456/restaurant/food/dish.jpg";

  it("accepts only HTTPS images matching the configured Cloudinary remote pattern", () => {
    expect(isTrustedCloudinaryImageUrl(source)).toBe(true);
    expect(isTrustedCloudinaryImageUrl("http://res.cloudinary.com/demo/image/upload/v1/a.jpg")).toBe(false);
    expect(isTrustedCloudinaryImageUrl("https://example.com/image/upload/v1/a.jpg")).toBe(false);
    expect(isTrustedCloudinaryImageUrl("https://res.cloudinary.com.evil.test/demo/image/upload/v1/a.jpg")).toBe(false);
    expect(isTrustedCloudinaryImageUrl("https://user@res.cloudinary.com/demo/image/upload/v1/a.jpg")).toBe(false);
  });

  it("creates version-preserving responsive URLs with bounded transforms", () => {
    expect(cloudinaryImageUrl(source, 640, 90)).toBe(
      "https://res.cloudinary.com/demo/image/upload/f_auto,q_90,w_640,c_limit/v123456/restaurant/food/dish.jpg",
    );
    expect(() => cloudinaryImageUrl(source, 5000, 90)).toThrow(/width/);
    expect(() => cloudinaryImageUrl(source, 640, 0)).toThrow(/quality/);
    expect(() => cloudinaryImageUrl("https://example.com/image.jpg", 640)).toThrow(/Cloudinary/);
  });
});
