import { beforeEach, describe, expect, it, vi } from 'vitest';

const { api } = vi.hoisted(() => ({ api: vi.fn() }));
vi.mock('./api', () => ({ api }));

import { getPublicTestimonials } from './contentApi';

describe('getPublicTestimonials', () => {
  beforeEach(() => {
    api.mockReset();
    api.mockResolvedValue([]);
  });

  it('fetches published testimonials without using a stale cache', async () => {
    await expect(getPublicTestimonials()).resolves.toEqual([]);
    expect(api).toHaveBeenCalledWith('/testimonials', { cache: 'no-store' });
  });
});
