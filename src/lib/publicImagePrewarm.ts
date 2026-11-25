import { api, ApiError } from "@/lib/api";
import {
  cloudinaryImageUrl,
  isTrustedCloudinaryImageUrl,
} from "@/lib/cloudinaryImageLoader";
import type {
  PublicChef,
  PublicFoodItem,
  PublicTestimonial,
  RestaurantProfile,
} from "@/lib/contentApi";
import { PUBLIC_CACHE_TAGS, type PublicCacheTag } from "@/lib/publicCacheTags";
import type { PublicHotelRoomType } from "@/lib/publicHotelApi";

export type PublicImagePrewarmHint =
  | { type: "food-item"; id: number }
  | { type: "chef"; id: number }
  | { type: "testimonial"; id: number }
  | { type: "hotel-room-type"; id: string };

export interface PublicImageSource {
  url: string;
  widths: readonly number[];
}

export interface PublicImagePrewarmReport {
  sourceCount: number;
  attempted: number;
  succeeded: number;
  failed: number;
  skipped: number;
  sourceFailures: number;
}

const MAX_SOURCE_IMAGES = 16;
const MAX_PREWARM_VARIANTS = 48;
const MAX_CONCURRENCY = 3;
const REQUEST_TIMEOUT_MS = 7000;
const MAX_HOTEL_IMAGES_PER_TYPE = 5;

const ACCEPT_PROFILES = [
  {
    name: "avif",
    value: "image/avif,image/webp,image/*,*/*;q=0.8",
  },
  {
    name: "webp",
    value: "image/webp,image/*,*/*;q=0.8",
  },
] as const;

function isTag(tags: readonly PublicCacheTag[], tag: PublicCacheTag): boolean {
  return tags.includes(tag);
}

async function publicGet<T>(path: string): Promise<T> {
  return api<T>(path, {
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  });
}

export async function collectPublicImageSources(
  tags: readonly PublicCacheTag[],
  hints: readonly PublicImagePrewarmHint[] = [],
): Promise<{ sources: PublicImageSource[]; skipped: number; sourceFailures: number }> {
  const sources = new Map<string, Set<number>>();
  let skipped = 0;
  let sourceFailures = 0;

  const add = (url: string | null | undefined, widths: readonly number[]) => {
    if (!url || !isTrustedCloudinaryImageUrl(url)) {
      if (url) skipped += 1;
      return;
    }
    let sourceWidths = sources.get(url);
    if (!sourceWidths) {
      if (sources.size >= MAX_SOURCE_IMAGES) {
        skipped += 1;
        return;
      }
      sourceWidths = new Set<number>();
      sources.set(url, sourceWidths);
    }
    widths.forEach((width) => sourceWidths!.add(width));
  };

  const get = async <T>(path: string): Promise<T | null> => {
    try {
      return await publicGet<T>(path);
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return null;
      sourceFailures += 1;
      return null;
    }
  };

  if (isTag(tags, PUBLIC_CACHE_TAGS.profile)) {
    const profile = await get<RestaurantProfile>("/restaurant-profile");
    if (profile) {
      add(profile.photo_url, [828, 1200, 1920]);
      add(profile.logo_url, [64, 96]);
    }
  }

  if (isTag(tags, PUBLIC_CACHE_TAGS.menu)) {
    const categories = await get<Array<{ category_id: number; name: string }>>(
      "/food-categories?limit=1",
    );
    const firstCategory = categories?.[0];
    if (firstCategory) {
      const items = await get<PublicFoodItem[]>(
        `/food-items?categoryId=${firstCategory.category_id}&limit=3`,
      );
      items?.forEach((item) => add(item.photo_url, [640]));
    }
  }
  const foodItemHints = hints.filter(
    (hint): hint is Extract<PublicImagePrewarmHint, { type: "food-item" }> =>
      hint.type === "food-item",
  );
  for (const { id } of foodItemHints) {
    const items = await get<PublicFoodItem[]>(`/food-items?id=${id}`);
    items?.forEach((item) => add(item.photo_url, [640]));
  }

  if (isTag(tags, PUBLIC_CACHE_TAGS.hotelRoomTypes)) {
    const roomTypes = await get<PublicHotelRoomType[]>("/hotel/room-types?limit=3");
    roomTypes?.slice(0, 3).forEach((roomType) => add(roomType.coverImage?.url, [828, 1200]));
  }

  for (const hint of hints) {
    if (hint.type !== "hotel-room-type") continue;
    const roomType = await get<PublicHotelRoomType>(
      `/hotel/room-types/${encodeURIComponent(hint.id)}`,
    );
    if (!roomType) continue;
    const images = (roomType.images?.length
      ? roomType.images
      : roomType.coverImage ? [roomType.coverImage] : [])
      .slice()
      .sort((left, right) => left.sortOrder - right.sortOrder)
      .slice(0, MAX_HOTEL_IMAGES_PER_TYPE);
    images.forEach((image, index) =>
        add(image.url, index === 0 ? [750, 828, 1200] : [640, 750, 828]),
    );
  }

  const chefHints = hints.filter(
    (hint): hint is Extract<PublicImagePrewarmHint, { type: "chef" }> =>
      hint.type === "chef",
  );
  for (const { id } of chefHints) {
    const chefs = await get<PublicChef[]>(`/chefs?id=${id}`);
    chefs?.forEach((chef) => add(chef.photo_url, [640]));
  }

  const testimonialHints = hints.filter(
    (hint): hint is Extract<PublicImagePrewarmHint, { type: "testimonial" }> =>
      hint.type === "testimonial",
  );
  for (const { id } of testimonialHints) {
    const testimonials = await get<PublicTestimonial[]>(`/testimonials?id=${id}`);
    testimonials?.forEach((testimonial) => add(testimonial.photo_url, [128, 256, 384]));
  }

  return {
    sources: [...sources].map(([url, widths]) => ({ url, widths: [...widths] })),
    skipped,
    sourceFailures,
  };
}

export async function prewarmCloudinaryImages(
  sources: readonly PublicImageSource[],
  fetcher: typeof fetch = fetch,
): Promise<Omit<PublicImagePrewarmReport, "sourceFailures">> {
  const requests = new Map<string, { url: string; accept: string }>();
  let skipped = 0;

  for (const source of sources) {
    if (!isTrustedCloudinaryImageUrl(source.url)) {
      skipped += 1;
      continue;
    }
    for (const width of source.widths) {
      let url: string;
      try {
        url = cloudinaryImageUrl(source.url, width, 90);
      } catch {
        skipped += 1;
        continue;
      }
      for (const profile of ACCEPT_PROFILES) {
        const key = `${url}\u0000${profile.name}`;
        if (requests.has(key)) continue;
        if (requests.size >= MAX_PREWARM_VARIANTS) {
          skipped += 1;
          continue;
        }
        requests.set(key, { url, accept: profile.value });
      }
    }
  }

  const tasks = [...requests.values()];
  let cursor = 0;
  let succeeded = 0;
  let failed = 0;

  const worker = async () => {
    while (cursor < tasks.length) {
      const task = tasks[cursor++];
      try {
        const response = await fetcher(task.url, {
          method: "GET",
          headers: { Accept: task.accept },
          redirect: "error",
          signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        });
        if (!response.ok) {
          failed += 1;
          await response.body?.cancel();
          continue;
        }
        const reader = response.body?.getReader();
        if (reader) {
          try {
            while (!(await reader.read()).done) {
              // Drain the optimized image so Cloudinary completes the CDN fill.
            }
          } finally {
            reader.releaseLock();
          }
        }
        succeeded += 1;
      } catch {
        failed += 1;
      }
    }
  };

  await Promise.all(
    Array.from({ length: Math.min(MAX_CONCURRENCY, tasks.length) }, () => worker()),
  );

  return {
    sourceCount: sources.length,
    attempted: tasks.length,
    succeeded,
    failed,
    skipped,
  };
}

export async function prewarmPublicImages(
  tags: readonly PublicCacheTag[],
  hints: readonly PublicImagePrewarmHint[] = [],
): Promise<PublicImagePrewarmReport> {
  const collected = await collectPublicImageSources(tags, hints);
  const warmed = await prewarmCloudinaryImages(collected.sources);
  return {
    ...warmed,
    skipped: warmed.skipped + collected.skipped,
    sourceFailures: collected.sourceFailures,
  };
}
