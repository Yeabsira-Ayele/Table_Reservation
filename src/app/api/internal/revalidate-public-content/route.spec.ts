import { beforeEach, describe, expect, it, vi } from 'vitest';

const { revalidateTag } = vi.hoisted(() => ({ revalidateTag: vi.fn() }));
vi.mock('next/cache', () => ({ revalidateTag }));

import { POST } from './route';

describe('POST /api/internal/revalidate-public-content', () => {
  beforeEach(() => {
    vi.stubEnv('PUBLIC_CACHE_REVALIDATION_SECRET', 'test-secret');
    revalidateTag.mockReset();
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
});
