import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Response } from 'express';
import { PublicCacheInvalidationService } from './public-cache-invalidation.service.js';
import { FoodController } from '../content/food/food.controller.js';
import type { FoodService } from '../content/food/food.service.js';
import type { CreateFoodItemDto } from '../content/dto/food.dto.js';
import { HotelRoomTypesController } from '../hotel/room-types/hotel-room-types.controller.js';
import type { HotelRoomTypesService } from '../hotel/room-types/hotel-room-types.service.js';

describe('admin image updates and public image pre-warming', () => {
  const service = new PublicCacheInvalidationService();

  beforeEach(() => {
    vi.stubEnv('NEXT_CACHE_REVALIDATION_URL', 'http://frontend.test/api/internal/revalidate-public-content');
    vi.stubEnv('PUBLIC_CACHE_REVALIDATION_SECRET', 'test-secret');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('sends an active menu image hint after its database write succeeds', async () => {
    const requests: unknown[] = [];
    vi.stubGlobal('fetch', vi.fn(async (_url: string, init: RequestInit) => {
      requests.push(JSON.parse(init.body as string));
      return new Response(null, { status: 200 });
    }));
    const createItem = vi.fn().mockResolvedValue({ food_id: 12, is_available: true });
    const food = {
      createItem,
    } as unknown as FoodService;
    const controller = new FoodController(food, service);
    const response = { setHeader: vi.fn() } as unknown as Response;

    await controller.createItem(
      { id: '7' },
      { category_id: 1, name: 'Soup', price: 12 } as CreateFoodItemDto,
      response,
    );

    expect(requests).toEqual([{
      tags: ['public:menu'],
      imageHints: [{ type: 'food-item', id: 12 }],
    }]);
    expect(createItem).toHaveBeenCalledWith(7, expect.objectContaining({ name: 'Soup' }));
  });

  it('identifies a room type after image deletion so only remaining public images are warmed', async () => {
    const requests: unknown[] = [];
    vi.stubGlobal('fetch', vi.fn(async (_url: string, init: RequestInit) => {
      requests.push(JSON.parse(init.body as string));
      return new Response(null, { status: 200 });
    }));
    const deleteImage = vi.fn().mockResolvedValue({ id: 'deleted-image-id', deleted: true });
    const roomTypes = {
      deleteImage,
    } as unknown as HotelRoomTypesService;
    const controller = new HotelRoomTypesController(roomTypes, service);
    const response = { setHeader: vi.fn() } as unknown as Response;
    const roomTypeId = 'c8c0f1d4-0ddc-4a2d-b6a7-1e13ee46084d';

    await controller.deleteImage(
      { id: '7' },
      roomTypeId,
      'f1b85f77-d8f3-4ee0-9dbb-5ca9162e57bf',
      response,
    );

    expect(requests).toEqual([{
      tags: ['public:hotel-room-types'],
      imageHints: [{ type: 'hotel-room-type', id: roomTypeId }],
    }]);
    expect(deleteImage).toHaveBeenCalledWith(
      7,
      roomTypeId,
      'f1b85f77-d8f3-4ee0-9dbb-5ca9162e57bf',
    );
  });
});
