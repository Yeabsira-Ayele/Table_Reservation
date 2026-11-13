import { beforeEach, describe, expect, it, vi } from 'vitest';

const { api } = vi.hoisted(() => ({ api: vi.fn() }));
vi.mock('./api', () => ({ api }));

import {
  getPublicCategories,
  getPublicChefs,
  getPublicFoodItems,
  getPublicHours,
  getPublicProfile,
  getPublicTestimonials,
} from './contentApi';
import { PUBLIC_CACHE_TAGS } from './publicCacheTags';

describe('public content cache tags', () => {
  beforeEach(() => {
    api.mockReset();
    api.mockResolvedValue([]);
  });

  it('tags each public read with only its related content tag', async () => {
    await Promise.all([
      getPublicProfile(),
      getPublicHours(),
      getPublicCategories(),
      getPublicFoodItems(),
      getPublicChefs(),
      getPublicTestimonials(),
    ]);

    expect(api).toHaveBeenNthCalledWith(1, '/restaurant-profile', {
      next: { revalidate: 60, tags: [PUBLIC_CACHE_TAGS.profile] },
    });
    expect(api).toHaveBeenNthCalledWith(2, '/opening-hours', {
      next: { revalidate: 60, tags: [PUBLIC_CACHE_TAGS.openingHours] },
    });
    expect(api).toHaveBeenNthCalledWith(3, '/food-categories', {
      next: { revalidate: 60, tags: [PUBLIC_CACHE_TAGS.menu] },
    });
    expect(api).toHaveBeenNthCalledWith(4, '/food-items', {
      next: { revalidate: 60, tags: [PUBLIC_CACHE_TAGS.menu] },
    });
    expect(api).toHaveBeenNthCalledWith(5, '/chefs', {
      next: { revalidate: 60, tags: [PUBLIC_CACHE_TAGS.chefs] },
    });
    expect(api).toHaveBeenNthCalledWith(6, '/testimonials', {
      next: { revalidate: 60, tags: [PUBLIC_CACHE_TAGS.testimonials] },
    });
  });
});
