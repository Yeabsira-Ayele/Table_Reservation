import { LoginRateLimiter } from './login-rate-limiter.js';

const MIN = 60_000;

function build() {
  let now = 1_000_000;
  const limiter = new LoginRateLimiter();
  limiter.now = () => now;
  return { limiter, advance: (ms: number) => (now += ms) };
}

describe('LoginRateLimiter', () => {
  it('defaults to 5 attempts per 10 minutes', () => {
    const { limiter } = build();
    expect(limiter.max).toBe(5);
    expect(limiter.windowMs).toBe(10 * MIN);
  });

  it('allows 5 attempts and blocks the 6th', () => {
    const { limiter } = build();
    for (let i = 0; i < 5; i++) {
      expect(limiter.consume(['ip:1']).allowed).toBe(true);
    }
    const sixth = limiter.consume(['ip:1']);
    expect(sixth.allowed).toBe(false);
    expect(sixth.retryAfterSeconds).toBe(600);
  });

  it('allows attempts again once the window has passed', () => {
    const { limiter, advance } = build();
    for (let i = 0; i < 5; i++) limiter.consume(['ip:1']);
    advance(10 * MIN);
    expect(limiter.consume(['ip:1']).allowed).toBe(true);
  });

  it('is a sliding window, so retry time counts from the oldest attempt', () => {
    const { limiter, advance } = build();
    limiter.consume(['ip:1']);
    advance(4 * MIN);
    for (let i = 0; i < 4; i++) limiter.consume(['ip:1']);
    advance(MIN);
    const blocked = limiter.consume(['ip:1']);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBe(5 * 60);
    advance(5 * MIN);
    expect(limiter.consume(['ip:1']).allowed).toBe(true);
  });

  it('blocked attempts do not extend the lockout', () => {
    const { limiter, advance } = build();
    for (let i = 0; i < 5; i++) limiter.consume(['ip:1']);
    for (let i = 0; i < 20; i++) limiter.consume(['ip:1']);
    advance(10 * MIN);
    expect(limiter.consume(['ip:1']).allowed).toBe(true);
  });

  it('limits by email even when the IP changes', () => {
    const { limiter } = build();
    for (let i = 0; i < 5; i++) {
      limiter.consume([`ip:${i}`, 'email:admin@x.com']);
    }
    expect(limiter.consume(['ip:new', 'email:admin@x.com']).allowed).toBe(false);
  });

  it('limits by IP even when the email changes', () => {
    const { limiter } = build();
    for (let i = 0; i < 5; i++) {
      limiter.consume(['ip:1', `email:${i}@x.com`]);
    }
    expect(limiter.consume(['ip:1', 'email:other@x.com']).allowed).toBe(false);
  });

  it('keeps different clients independent', () => {
    const { limiter } = build();
    for (let i = 0; i < 5; i++) limiter.consume(['ip:1', 'email:a@x.com']);
    expect(limiter.consume(['ip:2', 'email:b@x.com']).allowed).toBe(true);
  });

  it('does not count an attempt against a key when another key blocks it', () => {
    const { limiter } = build();
    for (let i = 0; i < 5; i++) limiter.consume(['ip:1', 'email:a@x.com']);
    limiter.consume(['ip:2', 'email:a@x.com']); // blocked by email
    for (let i = 0; i < 5; i++) {
      expect(limiter.consume(['ip:2', `email:${i}@x.com`]).allowed).toBe(true);
    }
  });
});