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
  getContactMessages,
  submitContactMessage,
  updateContactMessageStatus,
  updateOpeningHours,
} from './contentApi';
import { PUBLIC_CACHE_TAGS } from './publicCacheTags';

describe('public content cache tags', () => {
  beforeEach(() => {
    api.mockReset();
    api.mockResolvedValue([]);
  });

  describe('contact message API', () => {
    beforeEach(() => {
      api.mockReset();
    });

    it('submits messages through the backend', async () => {
      const message = { name: 'Ada', email: 'ada@example.com', message: 'Hello' };
      api.mockResolvedValue({ id: 'id-1', createdAt: '2026-01-01T00:00:00.000Z' });

      await submitContactMessage(message);

      expect(api).toHaveBeenCalledWith('/contact-messages', {
        method: 'POST',
        body: JSON.stringify(message),
      });
    });

    it('uses the protected admin endpoints to list messages and update their status', async () => {
      const row = { id: 'id-1', name: 'Ada', email: 'ada@example.com', message: 'Hello', status: 'read', createdAt: '2026-01-01T00:00:00.000Z' };
      api.mockResolvedValueOnce([row]).mockResolvedValueOnce(row);

      await expect(getContactMessages()).resolves.toEqual([row]);
      await expect(updateContactMessageStatus(row.id, 'read')).resolves.toEqual(row);

      expect(api).toHaveBeenNthCalledWith(1, '/admin/contact-messages');
      expect(api).toHaveBeenNthCalledWith(2, '/admin/contact-messages/id-1/status', {
        method: 'PATCH',
        body: JSON.stringify({ status: 'read' }),
      });
    });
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

  describe('opening hours updates', () => {
    beforeEach(() => {
      api.mockReset();
      api.mockResolvedValue([]);
    });

    it('sends only the fields accepted by the update DTO', async () => {
      const days = [0, 1, 2, 3, 4, 5, 6].map((day_of_week) => ({
        id: day_of_week + 1,
        day_of_week,
        is_closed: false,
        open_time: '10:00',
        close_time: '18:00',
      }));

      await updateOpeningHours(days);

      expect(api).toHaveBeenCalledWith('/admin/opening-hours', {
        method: 'PUT',
        body: JSON.stringify({
          days: days.map(({ day_of_week, is_closed, open_time, close_time }) => ({
            day_of_week,
            is_closed,
            open_time,
            close_time,
          })),
        }),
      });
    });
  });
});
