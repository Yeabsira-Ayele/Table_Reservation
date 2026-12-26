import { Injectable, Logger, Optional, type OnApplicationBootstrap } from '@nestjs/common';
import type { Response } from 'express';
import { PublicFoodCacheService } from '../content/public/public-food-cache.service.js';

export type PublicContentCacheTag =
  | 'public:profile'
  | 'public:opening-hours'
  | 'public:menu'
  | 'public:chefs'
  | 'public:testimonials'
  | 'public:layout'
  | 'public:hotel-room-types';

export type PublicImagePrewarmHint =
  | { type: 'food-item' | 'chef' | 'testimonial'; id: number }
  | { type: 'hotel-room-type'; id: string };

const INVALIDATION_HEADER = 'X-Public-Cache-Invalidation';
const RETRY_DELAYS_MS = [100, 250] as const;
const STARTUP_IMAGE_PREWARM_DELAY_MS = 1000;

@Injectable()
export class PublicCacheInvalidationService implements OnApplicationBootstrap {
  private readonly logger = new Logger(PublicCacheInvalidationService.name);
  constructor(
    @Optional() private readonly publicFoodCache?: PublicFoodCacheService,
  ) {}

  onApplicationBootstrap(): void {
    setTimeout(() => {
      void this.prewarmInitialPublicImages().catch(() => {
        this.logger.warn('Initial public image pre-warming could not be scheduled');
      });
    }, STARTUP_IMAGE_PREWARM_DELAY_MS).unref();
  }

  async afterSuccessfulWrite<T>(
    tags: readonly PublicContentCacheTag[],
    response: Pick<Response, 'setHeader'>,
    write: () => Promise<T>,
    getImageHints?: (result: T) => readonly PublicImagePrewarmHint[],
  ): Promise<T> {
    const result = await write();
    if (tags.includes('public:menu')) this.publicFoodCache?.clear();
    const imageHints = getImageHints?.(result) ?? [];
    if (!(await this.invalidate(tags, imageHints))) response.setHeader(INVALIDATION_HEADER, 'pending');
    return result;
  }

  async prewarmInitialPublicImages(): Promise<boolean> {
    return this.invalidate([
      'public:profile',
      'public:menu',
      'public:hotel-room-types',
    ]);
  }

  private async invalidate(
    tags: readonly PublicContentCacheTag[],
    imageHints: readonly PublicImagePrewarmHint[] = [],
  ): Promise<boolean> {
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
          body: JSON.stringify({
            tags,
            ...(imageHints.length ? { imageHints } : {}),
          }),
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
