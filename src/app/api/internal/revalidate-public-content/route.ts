import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { PUBLIC_CACHE_TAGS } from "@/lib/publicCacheTags";

const allowedTags = new Set<string>(Object.values(PUBLIC_CACHE_TAGS));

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

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ message: "Request body must be valid JSON." }, { status: 400 });
  }

  if (
    !body ||
    typeof body !== "object" ||
    !("tags" in body) ||
    !Array.isArray(body.tags) ||
    body.tags.length === 0 ||
    body.tags.length > allowedTags.size ||
    !body.tags.every((tag): tag is string => typeof tag === "string" && allowedTags.has(tag))
  ) {
    return Response.json({ message: "Request contains invalid cache tags." }, { status: 400 });
  }

  const tags = [...new Set(body.tags)];
  for (const tag of tags) {
    revalidateTag(tag, { expire: 0 });
  }

  return Response.json({ invalidated: tags });
}
