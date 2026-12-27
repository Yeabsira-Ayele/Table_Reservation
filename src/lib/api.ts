import type { LayoutProblem } from '@/types/layout';
import { PUBLIC_CACHE_INVALIDATION_PENDING_EVENT } from './publicCacheTags';

export const API_BASE = (process.env.NEXT_PUBLIC_API_URL ??
  (process.env.NODE_ENV === 'development' ? 'http://localhost:3001' : '')).replace(/\/+$/, '');

export interface ApiErrorData {
  status: number;
  message: string;
  problems?: Array<LayoutProblem | string>;
  conflictingItemIds?: string[];
  conflictingItems?: Array<{ id: string; name: string }>;
  conflictingReservations?: Array<{
    id: string;
    bookingReference: string;
    checkInDate: string;
    checkOutDate: string;
    status: string;
  }>;
  blockingBookings?: Array<{
    itemId: string;
    itemName: string;
    bookingId: string;
    guestName: string;
    date: string;
    startTime: string;
    endTime: string;
    partySize?: number;
  }>;
  retryAfter?: number;
}

export interface ApiRequestInit extends RequestInit {
  next?: { revalidate?: number; tags?: string[] };
}

type ErrorBody = {
  message?: string | string[];
  problems?: Array<LayoutProblem | string>;
  conflictingItemIds?: string[];
  conflictingItems?: Array<{ id: string; name: string }>;
  conflictingReservations?: ApiErrorData['conflictingReservations'];
  blockingBookings?: ApiErrorData['blockingBookings'];
};

export class ApiError extends Error implements ApiErrorData {
  readonly status: number;
  readonly problems?: Array<LayoutProblem | string>;
  readonly conflictingItemIds?: string[];
  readonly conflictingItems?: ApiErrorData['conflictingItems'];
  readonly conflictingReservations?: ApiErrorData['conflictingReservations'];
  readonly blockingBookings?: ApiErrorData['blockingBookings'];
  readonly retryAfter?: number;
  readonly body: unknown;

  constructor(
    status: number,
    message: string,
    details: {
      problems?: Array<LayoutProblem | string>;
      conflictingItemIds?: string[];
      conflictingItems?: ApiErrorData['conflictingItems'];
      conflictingReservations?: ApiErrorData['conflictingReservations'];
      blockingBookings?: ApiErrorData['blockingBookings'];
      retryAfter?: number;
      body?: unknown;
    } = {},
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.problems = details.problems;
    this.conflictingItemIds = details.conflictingItemIds;
    this.conflictingItems = details.conflictingItems;
    this.conflictingReservations = details.conflictingReservations;
    this.blockingBookings = details.blockingBookings;
    this.retryAfter = details.retryAfter;
    this.body = details.body;
  }
}

export function humanizeApiError(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
  }
  switch (error.status) {
    case 0:
      if (error.message.startsWith('NEXT_PUBLIC_API_URL')) {
        return 'The restaurant service is not available right now. Please try again later.';
      }
      return error.message || "Can't reach the server.";
    case 400:
      return error.message || 'Check the submitted information and try again.';
    case 401:
      return 'Your session has expired. Please sign in again.';
    case 403:
      return "You don't have permission to do that.";
    case 404:
      return 'The requested record could not be found.';
    case 409:
      return error.message || 'This change conflicts with existing data.';
    case 413:
      return 'The uploaded file is too large. Choose an image under 5 MB.';
    case 429:
      return `Too many requests. Try again in ${error.retryAfter ?? 60} seconds.`;
    case 503:
      return 'The service is temporarily unavailable. Please try again shortly.';
    default:
      return error.message || 'Something went wrong. Please try again.';
  }
}

function parseErrorBody(value: unknown): ErrorBody | undefined {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return undefined;
  const raw = value as Record<string, unknown>;
  const message =
    typeof raw.message === 'string'
      ? raw.message
      : Array.isArray(raw.message) && raw.message.every((part) => typeof part === 'string')
        ? raw.message
        : undefined;
  const problems =
    Array.isArray(raw.problems) &&
    raw.problems.every(
      (problem) =>
        typeof problem === 'string' ||
        (problem !== null &&
          typeof problem === 'object' &&
          typeof (problem as Record<string, unknown>).itemId === 'string' &&
          typeof (problem as Record<string, unknown>).itemName === 'string' &&
          typeof (problem as Record<string, unknown>).issue === 'string'),
    )
      ? raw.problems as Array<LayoutProblem | string>
      : undefined;
  const conflictingItemIds =
    Array.isArray(raw.conflictingItemIds) &&
    raw.conflictingItemIds.every((id) => typeof id === 'string')
      ? raw.conflictingItemIds
      : undefined;
  const conflictingItems =
    Array.isArray(raw.conflictingItems) &&
    raw.conflictingItems.every((item) =>
      item !== null &&
      typeof item === 'object' &&
      typeof (item as Record<string, unknown>).id === 'string' &&
      typeof (item as Record<string, unknown>).name === 'string',
    )
      ? raw.conflictingItems as Array<{ id: string; name: string }>
      : undefined;
  const conflictingReservations =
    Array.isArray(raw.conflictingReservations) &&
    raw.conflictingReservations.every((reservation) => {
      if (!reservation || typeof reservation !== 'object') return false;
      const entry = reservation as Record<string, unknown>;
      return ['id', 'bookingReference', 'checkInDate', 'checkOutDate', 'status']
        .every((key) => typeof entry[key] === 'string');
    })
      ? raw.conflictingReservations as NonNullable<ApiErrorData['conflictingReservations']>
      : undefined;
  const blockingBookings =
    Array.isArray(raw.blockingBookings) &&
    raw.blockingBookings.every((booking) => {
      if (!booking || typeof booking !== 'object') return false;
      const entry = booking as Record<string, unknown>;
      return ['itemId', 'itemName', 'bookingId', 'guestName', 'date', 'startTime', 'endTime']
        .every((key) => typeof entry[key] === 'string');
    })
      ? raw.blockingBookings as NonNullable<ApiErrorData['blockingBookings']>
      : undefined;
  return { message, problems, conflictingItemIds, conflictingItems, conflictingReservations, blockingBookings };
}

export function apiUrl(path: string): string {
  if (!API_BASE) {
    throw new ApiError(0, 'NEXT_PUBLIC_API_URL must be configured before calling the API.');
  }
  return `${API_BASE}${path}`;
}

export async function api<T>(path: string, options: ApiRequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set('Accept', 'application/json');
  if (typeof options.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let response: Response;
  try {
    response = await fetch(apiUrl(path), {
      ...options,
      cache: options.cache ?? (typeof window === 'undefined' ? undefined : 'no-store'),
      credentials: 'include',
      headers,
    });
  } catch {
    throw new ApiError(0, "Can't reach the server. Check that the backend is running.");
  }

  const text = await response.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (
    response.ok &&
    response.headers.get('X-Public-Cache-Invalidation') === 'pending' &&
    typeof window !== 'undefined'
  ) {
    window.dispatchEvent(new Event(PUBLIC_CACHE_INVALIDATION_PENDING_EVENT));
  }

  if (!response.ok) {
    const body = parseErrorBody(data);
    const rawMessage = body?.message;
    const parsedMessage = Array.isArray(rawMessage)
      ? rawMessage.join(', ')
      : rawMessage;
    const message = parsedMessage || response.statusText || 'Something went wrong.';
    const retryValue = Number(response.headers.get('Retry-After'));
    throw new ApiError(response.status, message, {
      problems: body?.problems,
      conflictingItemIds: body?.conflictingItemIds,
      conflictingItems: body?.conflictingItems,
      conflictingReservations: body?.conflictingReservations,
      blockingBookings: body?.blockingBookings,
      retryAfter: Number.isFinite(retryValue) && retryValue > 0 ? retryValue : undefined,
      body: data,
    });
  }

  return data as T;
}
