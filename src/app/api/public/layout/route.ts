import { ApiError, api } from "@/lib/api";
import { PUBLIC_CACHE_TAGS } from "@/lib/publicCacheTags";

export async function GET() {
  try {
    const layout = await api<unknown>("/layout", {
      next: { revalidate: 60, tags: [PUBLIC_CACHE_TAGS.layout] },
    });
    return Response.json(layout);
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    const status = error.status >= 400 && error.status <= 599 ? error.status : 502;
    return Response.json(error.body ?? { message: error.message }, { status });
  }
}
