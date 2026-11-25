import { beforeEach, describe, expect, it, vi } from 'vitest';

const { revalidateTag, after, prewarmPublicImages } = vi.hoisted(() => ({
  revalidateTag: vi.fn(),
  after: vi.fn<(callback: () => void | Promise<void>) => void>(),
  prewarmPublicImages: vi.fn(async () => ({
    sourceCount: 0,
    attempted: 0,
    succeeded: 0,
    failed: 0,
    skipped: 0,
    sourceFailures: 0,
  })),
}));
vi.mock('next/cache', () => ({ revalidateTag }));
vi.mock('next/server', () => ({ after }));
vi.mock('@/lib/publicImagePrewarm', () => ({ prewarmPublicImages }));

import { POST } from './route';

describe('POST /api/internal/revalidate-public-content', () => {
  beforeEach(() => {
    vi.stubEnv('PUBLIC_CACHE_REVALIDATION_SECRET', 'test-secret');
    revalidateTag.mockReset();
    after.mockReset();
    prewarmPublicImages.mockClear();
  });

  it('rejects requests without the shared secret', async () => {
    const response = await POST(
      new Request('http://localhost/api/internal/revalidate-public-content', {
        method: 'POST',
        body: JSON.stringify({ tags: ['public:menu'] }),
      }),
    );

    expect(response.status).toBe(401);
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it('rejects tags outside the public-content allowlist', async () => {
    const response = await POST(
      new Request('http://localhost/api/internal/revalidate-public-content', {
        method: 'POST',
        headers: { authorization: 'Bearer test-secret' },
        body: JSON.stringify({ tags: ['admin:reservations'] }),
      }),
    );

    expect(response.status).toBe(400);
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it('hard-expires each unique allowed tag', async () => {
    const response = await POST(
      new Request('http://localhost/api/internal/revalidate-public-content', {
        method: 'POST',
        headers: { authorization: 'Bearer test-secret' },
        body: JSON.stringify({ tags: ['public:menu', 'public:menu', 'public:hotel-room-types'] }),
      }),
    );

    expect(response.status).toBe(200);
    expect(revalidateTag).toHaveBeenNthCalledWith(1, 'public:menu', { expire: 0 });
    expect(revalidateTag).toHaveBeenNthCalledWith(2, 'public:hotel-room-types', { expire: 0 });
  });

  it('schedules warming only from an authenticated request with bounded entity hints', async () => {
    const response = await POST(
      new Request('http://localhost/api/internal/revalidate-public-content', {
        method: 'POST',
        headers: { authorization: 'Bearer test-secret' },
        body: JSON.stringify({
          tags: ['public:menu'],
          imageHints: [{ type: 'food-item', id: 12 }],
        }),
      }),
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ prewarming: 'scheduled' });
    expect(after).toHaveBeenCalledTimes(1);
    const callback = after.mock.calls[0][0];
    await callback();
    expect(prewarmPublicImages).toHaveBeenCalledWith(
      ['public:menu'],
      [{ type: 'food-item', id: 12 }],
    );
  });

  it('rejects arbitrary image URLs instead of accepting them as warm targets', async () => {
    const response = await POST(
      new Request('http://localhost/api/internal/revalidate-public-content', {
        method: 'POST',
        headers: { authorization: 'Bearer test-secret' },
        body: JSON.stringify({
          tags: ['public:menu'],
          imageHints: [{
            type: 'food-item',
            id: 12,
            url: 'https://attacker.test/image.jpg',
          }],
        }),
      }),
    );

    expect(response.status).toBe(400);
    expect(revalidateTag).not.toHaveBeenCalled();
    expect(after).not.toHaveBeenCalled();
  });

  it('does not accept caller-supplied URL lists', async () => {
    const response = await POST(
      new Request('http://localhost/api/internal/revalidate-public-content', {
        method: 'POST',
        headers: { authorization: 'Bearer test-secret' },
        body: JSON.stringify({
          tags: ['public:menu'],
          imageUrls: ['https://res.cloudinary.com/demo/image/upload/v1/image.jpg'],
        }),
      }),
    );

    expect(response.status).toBe(400);
    expect(revalidateTag).not.toHaveBeenCalled();
    expect(after).not.toHaveBeenCalled();
  });

  it('rejects oversized internal requests before invalidating cache tags', async () => {
    const response = await POST(
      new Request('http://localhost/api/internal/revalidate-public-content', {
        method: 'POST',
        headers: { authorization: 'Bearer test-secret' },
        body: JSON.stringify({ tags: ['public:menu'], padding: 'x'.repeat(20_000) }),
      }),
    );

    expect(response.status).toBe(413);
    expect(revalidateTag).not.toHaveBeenCalled();
    expect(after).not.toHaveBeenCalled();
  });
});
