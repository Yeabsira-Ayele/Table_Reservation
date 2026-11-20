import { Injectable, Logger } from '@nestjs/common';
import type { Response } from 'express';

export type PublicContentCacheTag =
  | 'public:profile'
  | 'public:opening-hours'
  | 'public:menu'
  | 'public:chefs'
  | 'public:testimonials'
  | 'public:layout'
  | 'public:hotel-room-types';

const INVALIDATION_HEADER = 'X-Public-Cache-Invalidation';
const RETRY_DELAYS_MS = [100, 250] as const;

@Injectable()
export class PublicCacheInvalidationService {
  private readonly logger = new Logger(PublicCacheInvalidationService.name);

  async afterSuccessfulWrite<T>(
    tags: readonly PublicContentCacheTag[],
    response: Pick<Response, 'setHeader'>,
    write: () => Promise<T>,
  ): Promise<T> {
    const result = await write();
    if (!(await this.invalidate(tags))) response.setHeader(INVALIDATION_HEADER, 'pending');
    return result;
  }

  private async invalidate(tags: readonly PublicContentCacheTag[]): Promise<boolean> {
    const url = process.env.NEXT_CACHE_REVALIDATION_URL;
    const secret = process.env.PUBLIC_CACHE_REVALIDATION_SECRET;
    if (!url || !secret) {
      this.logger.warn(
        `Public cache invalidation is not configured; pending tags: ${tags.join(', ')}`,
      );
      return false;
    }

    let lastFailure = 'No response';
    for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt += 1) {
      try {
        const result = await fetch(url, {
          method: 'POST',
          headers: {
            authorization: `Bearer ${secret}`,
            'content-type': 'application/json',
          },
          body: JSON.stringify({ tags }),
          signal: AbortSignal.timeout(2500),
        });
        if (result.ok) return true;
        lastFailure = `HTTP ${result.status}`;
      } catch (cause) {
        lastFailure = cause instanceof Error ? cause.message : String(cause);
      }

      const delay = RETRY_DELAYS_MS[attempt];
      if (delay !== undefined) {
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }

    this.logger.warn(
      `Public cache invalidation remains pending after ${RETRY_DELAYS_MS.length + 1} attempts for ${tags.join(', ')} (${lastFailure})`,
    );
    return false;
  }
}
