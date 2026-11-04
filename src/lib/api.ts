import type { LayoutProblem } from '@/types/layout';

const BASE = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000').replace(/\/+$/, '');

export interface ApiErrorData {
  status: number;
  message: string;
  problems?: Array<LayoutProblem | string>;
  conflictingItemIds?: string[];
  retryAfter?: number;
}

type ErrorBody = {
  message?: string | string[];
  problems?: Array<LayoutProblem | string>;
  conflictingItemIds?: string[];
};

export class ApiError extends Error implements ApiErrorData {
  readonly status: number;
  readonly problems?: Array<LayoutProblem | string>;
  readonly conflictingItemIds?: string[];
  readonly retryAfter?: number;
  readonly body: unknown;

  constructor(
    status: number,
    message: string,
    details: {
      problems?: Array<LayoutProblem | string>;
      conflictingItemIds?: string[];
      retryAfter?: number;
      body?: unknown;
    } = {},
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.problems = details.problems;
    this.conflictingItemIds = details.conflictingItemIds;
    this.retryAfter = details.retryAfter;
    this.body = details.body;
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
  return { message, problems, conflictingItemIds };
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set('Accept', 'application/json');
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let response: Response;
  try {
    response = await fetch(`${BASE}${path}`, {
      ...options,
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
      retryAfter: Number.isFinite(retryValue) && retryValue > 0 ? retryValue : undefined,
      body: data,
    });
  }

  return data as T;
}
