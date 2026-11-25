import type { ImageProps } from "next/image";

export const CLOUDINARY_REMOTE_IMAGE_PATTERN = {
  protocol: "https" as const,
  hostname: "res.cloudinary.com",
  pathname: "/**/image/upload/**",
};

const CLOUDINARY_DELIVERY_PATH = /^\/[^/]+\/image\/upload\/.+$/;

export function isTrustedCloudinaryImageUrl(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 2048) return false;
  try {
    const url = new URL(value);
    return (
      url.protocol === CLOUDINARY_REMOTE_IMAGE_PATTERN.protocol + ":" &&
      url.hostname === CLOUDINARY_REMOTE_IMAGE_PATTERN.hostname &&
      !url.username &&
      !url.password &&
      !url.port &&
      !url.search &&
      !url.hash &&
      CLOUDINARY_DELIVERY_PATH.test(url.pathname)
    );
  } catch {
    return false;
  }
}

export function cloudinaryImageUrl(src: string, width: number, quality = 90): string {
  if (!isTrustedCloudinaryImageUrl(src)) {
    throw new Error("Only configured Cloudinary image URLs can use the Cloudinary loader.");
  }
  if (!Number.isInteger(width) || width < 1 || width > 3840) {
    throw new Error("Cloudinary image width must be between 1 and 3840.");
  }
  if (!Number.isInteger(quality) || quality < 1 || quality > 100) {
    throw new Error("Cloudinary image quality must be between 1 and 100.");
  }

  const url = new URL(src);
  const uploadPath = "/image/upload/";
  const uploadIndex = url.pathname.indexOf(uploadPath);
  const insertionPoint = uploadIndex + uploadPath.length;
  url.pathname = `${url.pathname.slice(0, insertionPoint)}f_auto,q_${quality},w_${width},c_limit/${url.pathname.slice(insertionPoint)}`;
  return url.toString();
}

export const cloudinaryImageLoader: NonNullable<ImageProps["loader"]> = ({
  src,
  width,
  quality,
}) => cloudinaryImageUrl(src, width, quality ?? 90);
