import { Injectable } from '@nestjs/common';

type CacheEntry = { expiresAt: number; value: unknown };

@Injectable()
export class PublicFoodCacheService {
  private readonly entries = new Map<string, CacheEntry>();
  private generation = 0;

  async getOrSet<T>(key: string, loader: () => Promise<T>): Promise<T> {
    const now = Date.now();
    const cached = this.entries.get(key);
    if (cached && cached.expiresAt > now) return cached.value as T;
    if (cached) this.entries.delete(key);

    const generation = this.generation;
    const value = await loader();
    if (generation === this.generation) {
      this.entries.set(key, { expiresAt: Date.now() + 60_000, value });
    }
    return value;
  }

  clear() {
    this.entries.clear();
    this.generation += 1;
  }
}
