// The only place that talks to the backend. Components never call fetch directly.
const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

export class ApiError extends Error {
  status: number;
  retryAfter?: number; // seconds, from the Retry-After header (sent with 429)
  body: unknown; // the parsed error body, e.g. { problems: [...] } or { bookings: [...] } from layout publish
  constructor(status: number, message: string, retryAfter?: number, body: unknown = null) {
    super(message);
    this.status = status;
    this.retryAfter = retryAfter;
    this.body = body;
  }
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      ...options,
      credentials: "include", // sends the login cookie
      headers: options.body ? { "Content-Type": "application/json" } : undefined,
    });
  } catch {
    throw new ApiError(0, "Can't reach the server. Check that the backend is running.");
  }

  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try { data = JSON.parse(text); } catch { data = null; }
  }

  if (!res.ok) {
    const m = (data as { message?: string | string[] } | null)?.message;
    const header = Number(res.headers.get("Retry-After"));
    throw new ApiError(
      res.status,
      (Array.isArray(m) ? m.join(", ") : m) ?? "Something went wrong",
      Number.isFinite(header) && header > 0 ? header : undefined,
      data,
    );
  }
  return data as T;
}
