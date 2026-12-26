import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PublicCacheInvalidationService } from './public-cache-invalidation.service.js';

describe('PublicCacheInvalidationService', () => {
  const service = new PublicCacheInvalidationService();

  beforeEach(() => {
    vi.stubEnv('NEXT_CACHE_REVALIDATION_URL', 'http://frontend.test/api/revalidate');
    vi.stubEnv('PUBLIC_CACHE_REVALIDATION_SECRET', 'test-secret');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('invalidates only after a successful write', async () => {
    const calls: string[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (_url: string, init: RequestInit) => {
        calls.push('invalidate');
        expect(init.body).toBe('{"tags":["public:menu"]}');
        return new Response(null, { status: 200 });
      }),
    );
    const response = { setHeader: vi.fn() };
    const write = vi.fn(async () => {
      calls.push('write');
      return { id: 1 };
    });

    await expect(
      service.afterSuccessfulWrite(['public:menu'], response, write),
    ).resolves.toEqual({ id: 1 });

    expect(calls).toEqual(['write', 'invalidate']);
  });

  it('clears public food memory cache after a successful menu write', async () => {
    const clear = vi.fn();
    const menuCache = { clear } as never;
    const serviceWithCache = new PublicCacheInvalidationService(menuCache);
    vi.stubGlobal('fetch', vi.fn(async () => new Response(null, { status: 200 })));

    await serviceWithCache.afterSuccessfulWrite(
      ['public:menu'],
      { setHeader: vi.fn() },
      async () => ({ ok: true }),
    );

    expect(clear).toHaveBeenCalledOnce();
  });

  it('invalidates public room metadata after a successful room catalog write', async () => {
    const fetchMock = vi.fn(async (_url: string, init: RequestInit) => {
      expect(init.body).toBe('{"tags":["public:hotel-room-types"]}');
      return new Response(null, { status: 200 });
    });
    vi.stubGlobal('fetch', fetchMock);
    const response = { setHeader: vi.fn() };

    await expect(
      service.afterSuccessfulWrite(
        ['public:hotel-room-types'],
        response,
        async () => ({ id: 'room-type-id' }),
      ),
    ).resolves.toEqual({ id: 'room-type-id' });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(response.setHeader).not.toHaveBeenCalled();
  });

  it('sends a public entity hint only after the image-bearing write succeeds', async () => {
    const fetchMock = vi.fn(async (_url: string, init: RequestInit) => {
      expect(init.body).toBe(
        '{"tags":["public:menu"],"imageHints":[{"type":"food-item","id":12}]}',
      );
      return new Response(null, { status: 200 });
    });
    vi.stubGlobal('fetch', fetchMock);
    const response = { setHeader: vi.fn() };

    await expect(
      service.afterSuccessfulWrite(
        ['public:menu'],
        response,
        async () => ({ food_id: 12, is_available: true }),
        (item) => item.is_available ? [{ type: 'food-item', id: item.food_id }] : [],
      ),
    ).resolves.toEqual({ food_id: 12, is_available: true });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(response.setHeader).not.toHaveBeenCalled();
  });

  it('requests critical public images on backend startup', async () => {
    const fetchMock = vi.fn(async (_url: string, init: RequestInit) => {
      expect(init.body).toBe(
        '{"tags":["public:profile","public:menu","public:hotel-room-types"]}',
      );
      return new Response(null, { status: 200 });
    });
    vi.stubGlobal('fetch', fetchMock);

    await expect(service.prewarmInitialPublicImages()).resolves.toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('does not invalidate or change response when the write fails', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const response = { setHeader: vi.fn() };
    const writeError = new Error('write failed');

    await expect(
      service.afterSuccessfulWrite(
        ['public:profile'],
        response,
        async () => Promise.reject(writeError),
      ),
    ).rejects.toBe(writeError);

    expect(fetchMock).not.toHaveBeenCalled();
    expect(response.setHeader).not.toHaveBeenCalled();
  });

  it('retries failed invalidation and marks the successful write as pending', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error('frontend unavailable'));
    vi.stubGlobal('fetch', fetchMock);
    const response = { setHeader: vi.fn() };

    await expect(
      service.afterSuccessfulWrite(['public:layout'], response, async () => 'published'),
    ).resolves.toBe('published');

    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(response.setHeader).toHaveBeenCalledWith(
      'X-Public-Cache-Invalidation',
      'pending',
    );
  });
});
