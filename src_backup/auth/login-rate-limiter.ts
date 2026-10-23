import { Injectable } from '@nestjs/common';

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

const toPositiveInt = (value: string | undefined, fallback: number) => {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : fallback;
};

// Sliding-window limiter: at most `max` login attempts per `windowMs`, tracked
// per key. In memory, so it is per server instance and resets on restart. If
// you ever run several instances, move the counters to the database or Redis.
@Injectable()
export class LoginRateLimiter {
  readonly max = toPositiveInt(process.env.LOGIN_RATE_LIMIT_MAX, 5);
  readonly windowMs =
    toPositiveInt(process.env.LOGIN_RATE_LIMIT_WINDOW_MINUTES, 10) * 60_000;

  // The clock. Tests replace it to control time. It must stay a property and not a
  // constructor parameter, because NestJS would try to inject a constructor parameter.
  now: () => number = Date.now;

  private readonly attempts = new Map<string, number[]>();
  private lastSweep = 0;

  // Records one attempt against every key, or rejects without recording if any
  // key is already at the limit (rejected attempts don't extend the lockout).
  consume(keys: string[]): RateLimitResult {
    const now = this.now();
    this.sweep(now);

    for (const key of keys) {
      const hits = this.recent(key, now);
      if (hits.length >= this.max) {
        const retryMs = hits[0] + this.windowMs - now;
        return { allowed: false, retryAfterSeconds: Math.ceil(retryMs / 1000) };
      }
    }
    for (const key of keys) {
      this.recent(key, now).push(now);
    }
    return { allowed: true, retryAfterSeconds: 0 };
  }

  // Returns the live (unexpired) timestamp list for a key, creating it if needed.
  private recent(key: string, now: number): number[] {
    const fresh = (this.attempts.get(key) ?? []).filter(
      (t) => now - t < this.windowMs,
    );
    this.attempts.set(key, fresh);
    return fresh;
  }

  // Drop idle keys now and then so the map can't grow without bound.
  private sweep(now: number) {
    if (now - this.lastSweep < this.windowMs) return;
    this.lastSweep = now;
    for (const [key, hits] of this.attempts) {
      if (!hits.some((t) => now - t < this.windowMs)) this.attempts.delete(key);
    }
  }
}