import { PublicFoodCacheService } from './public-food-cache.service.js';

describe('PublicFoodCacheService', () => {
  it('reuses a value for 60 seconds and reloads after expiry', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
    const cache = new PublicFoodCacheService();
    const loader = vi.fn(async () => ({ value: 1 }));

    await expect(cache.getOrSet('items', loader)).resolves.toEqual({ value: 1 });
    await expect(cache.getOrSet('items', loader)).resolves.toEqual({ value: 1 });
    expect(loader).toHaveBeenCalledOnce();

    vi.advanceTimersByTime(60_000);
    await expect(cache.getOrSet('items', loader)).resolves.toEqual({ value: 1 });
    expect(loader).toHaveBeenCalledTimes(2);
    vi.useRealTimers();
  });

  it('clear removes cached public food values', async () => {
    const cache = new PublicFoodCacheService();
    const loader = vi.fn(async () => ({ value: 1 }));

    await cache.getOrSet('categories', loader);
    cache.clear();
    await cache.getOrSet('categories', loader);
    expect(loader).toHaveBeenCalledTimes(2);
  });

  it('does not repopulate cache from a read that finishes after clear', async () => {
    let resolveLoad!: (value: { value: number }) => void;
    const cache = new PublicFoodCacheService();
    const loader = vi.fn(
      () => new Promise<{ value: number }>((resolve) => {
        resolveLoad = resolve;
      }),
    );

    const pending = cache.getOrSet('items', loader);
    cache.clear();
    resolveLoad({ value: 1 });
    await pending;

    const afterClearLoader = vi.fn(async () => ({ value: 2 }));
    await expect(cache.getOrSet('items', afterClearLoader)).resolves.toEqual({ value: 2 });
    expect(afterClearLoader).toHaveBeenCalledOnce();
  });
});
