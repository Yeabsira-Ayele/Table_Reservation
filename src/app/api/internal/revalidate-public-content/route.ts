import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { after } from "next/server";
import { prewarmPublicImages, type PublicImagePrewarmHint } from "@/lib/publicImagePrewarm";
import { PUBLIC_CACHE_TAGS, type PublicCacheTag } from "@/lib/publicCacheTags";

const allowedTags = new Set<string>(Object.values(PUBLIC_CACHE_TAGS));
const MAX_IMAGE_HINTS = 8;
const MAX_REQUEST_BODY_BYTES = 16 * 1024;

function isImagePrewarmHint(
  value: unknown,
  tags: readonly string[],
): value is PublicImagePrewarmHint {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const hint = value as Record<string, unknown>;
  if (Object.keys(hint).length !== 2 || !("type" in hint) || !("id" in hint)) return false;
  if (hint.type === "food-item") {
    return tags.includes(PUBLIC_CACHE_TAGS.menu) &&
      typeof hint.id === "number" &&
      Number.isSafeInteger(hint.id) &&
      hint.id > 0;
  }
  if (hint.type === "chef") {
    return tags.includes(PUBLIC_CACHE_TAGS.chefs) &&
      typeof hint.id === "number" &&
      Number.isSafeInteger(hint.id) &&
      hint.id > 0;
  }
  if (hint.type === "testimonial") {
    return tags.includes(PUBLIC_CACHE_TAGS.testimonials) &&
      typeof hint.id === "number" &&
      Number.isSafeInteger(hint.id) &&
      hint.id > 0;
  }
  if (hint.type === "hotel-room-type") {
    return tags.includes(PUBLIC_CACHE_TAGS.hotelRoomTypes) &&
      typeof hint.id === "string" &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(hint.id);
  }
  return false;
}

function validImageHints(value: unknown, tags: readonly string[]): value is PublicImagePrewarmHint[] {
  if (value === undefined) return true;
  if (!Array.isArray(value) || value.length > MAX_IMAGE_HINTS) return false;
  const keys = new Set<string>();
  for (const hint of value) {
    if (!isImagePrewarmHint(hint, tags)) return false;
    const key = `${hint.type}:${hint.id}`;
    if (keys.has(key)) return false;
    keys.add(key);
  }
  return true;
}

function isAuthorized(request: Request, secret: string): boolean {
  const authorization = request.headers.get("authorization") ?? "";
  const expected = Buffer.from(`Bearer ${secret}`);
  const received = Buffer.from(authorization);
  return received.length === expected.length && timingSafeEqual(received, expected);
}

export async function POST(request: Request) {
  const secret = process.env.PUBLIC_CACHE_REVALIDATION_SECRET;
  if (!secret) {
    return Response.json({ message: "Cache revalidation is not configured." }, { status: 503 });
  }
  if (!isAuthorized(request, secret)) {
    return Response.json({ message: "Unauthorized." }, { status: 401 });
  }

  const contentLength = request.headers.get("content-length");
  if (contentLength && /^\d+$/.test(contentLength) && Number(contentLength) > MAX_REQUEST_BODY_BYTES) {
    return Response.json({ message: "Request body is too large." }, { status: 413 });
  }

  let body: unknown;
  try {
    const reader = request.body?.getReader();
    if (!reader) throw new Error("Missing request body");
    const decoder = new TextDecoder();
    let text = "";
    let totalBytes = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > MAX_REQUEST_BODY_BYTES) {
        await reader.cancel();
        return Response.json({ message: "Request body is too large." }, { status: 413 });
      }
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
    body = JSON.parse(text);
  } catch {
    return Response.json({ message: "Request body must be valid JSON." }, { status: 400 });
  }

  if (
    !body ||
    typeof body !== "object" ||
    Object.keys(body).some((key) => key !== "tags" && key !== "imageHints") ||
    !("tags" in body) ||
    !Array.isArray(body.tags) ||
    body.tags.length === 0 ||
    body.tags.length > allowedTags.size ||
    !body.tags.every((tag): tag is string => typeof tag === "string" && allowedTags.has(tag))
  ) {
    return Response.json({ message: "Request contains invalid cache tags." }, { status: 400 });
  }

  const tags = [...new Set(body.tags)] as PublicCacheTag[];
  const imageHints = "imageHints" in body ? body.imageHints : undefined;
  if (!validImageHints(imageHints, tags)) {
    return Response.json({ message: "Request contains invalid image prewarm hints." }, { status: 400 });
  }
  for (const tag of tags) {
    revalidateTag(tag, { expire: 0 });
  }

  const imageTags = new Set<PublicCacheTag>([
    PUBLIC_CACHE_TAGS.profile,
    PUBLIC_CACHE_TAGS.menu,
    PUBLIC_CACHE_TAGS.hotelRoomTypes,
  ]);
  const shouldPrewarm = tags.some((tag) => imageTags.has(tag)) || (imageHints?.length ?? 0) > 0;
  if (shouldPrewarm) {
    after(async () => {
      try {
        const report = await prewarmPublicImages(tags, imageHints ?? []);
        const summary =
          `sources=${report.sourceCount} requests=${report.attempted} ` +
          `warmed=${report.succeeded} failed=${report.failed} skipped=${report.skipped} ` +
          `sourceFailures=${report.sourceFailures}`;
        if (report.failed || report.sourceFailures) {
          console.warn(`[public-image-prewarm] ${summary}`);
        } else {
          console.info(`[public-image-prewarm] ${summary}`);
        }
      } catch {
        console.warn("[public-image-prewarm] background prewarming failed");
      }
    });
  }

  return Response.json({ invalidated: tags, prewarming: shouldPrewarm ? "scheduled" : "not-needed" });
}
