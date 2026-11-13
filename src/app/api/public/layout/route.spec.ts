import { beforeEach, describe, expect, it, vi } from 'vitest';

const { api } = vi.hoisted(() => ({ api: vi.fn() }));
vi.mock('@/lib/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/api')>();
  return { ...actual, api };
});

import { GET } from './route';
import { PUBLIC_CACHE_TAGS } from '@/lib/publicCacheTags';

describe('GET /api/public/layout', () => {
  beforeEach(() => api.mockReset());

  it('loads public layout with its targeted Next.js cache tag', async () => {
    api.mockResolvedValue({ items: [] });

    const response = await GET();

    expect(api).toHaveBeenCalledWith('/layout', {
      next: { revalidate: 60, tags: [PUBLIC_CACHE_TAGS.layout] },
    });
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ items: [] });
  });
});
