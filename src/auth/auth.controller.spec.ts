import { HttpException } from '@nestjs/common';
import { AuthController } from './auth.controller.js';
import { LoginRateLimiter } from './login-rate-limiter.js';

function build(adminOk = false) {
  const credentials: any = {
    verify: vi.fn(async () =>
      adminOk ? { id: '1', name: 'A', email: 'a@x.com' } : null,
    ),
  };
  const signIn: any = {
    signIn: vi.fn(async () => ({ session: { mfa: null } })),
  };
  const controller = new AuthController(credentials, signIn, new LoginRateLimiter());
  const headers: Record<string, string> = {};
  const res: any = { setHeader: (k: string, v: string) => (headers[k] = v) };
  const req: any = { ip: '10.0.0.1' };
  const attempt = (email = 'a@x.com') =>
    controller.signIn({ email, password: 'pw' }, req, res);
  return { attempt, credentials, headers };
}

describe('AuthController.signIn rate limit', () => {
  it('rejects the 6th attempt in the window with 429 and Retry-After, before checking the password', async () => {
    const { attempt, credentials, headers } = build(false);
    for (let i = 0; i < 5; i++) await attempt().catch(() => {});
    expect(credentials.verify.mock.calls.length).toBe(5);

    let error: any;
    try { await attempt(); } catch (e) { error = e; }
    expect(error instanceof HttpException).toBe(true);
    expect(error.getStatus()).toBe(429);
    expect(headers['Retry-After']).toBe('600');
    expect(credentials.verify.mock.calls.length).toBe(5);
  });

  it('treats email case and spacing as the same account', async () => {
    const { attempt } = build(false);
    for (let i = 0; i < 5; i++) await attempt(i % 2 ? 'A@X.com ' : 'a@x.com').catch(() => {});
    let status: number | undefined;
    try { await attempt(' A@x.COM'); } catch (e: any) { status = e.getStatus(); }
    expect(status).toBe(429);
  });

  it('still logs in normally under the limit', async () => {
    const { attempt } = build(true);
    await expect(attempt()).resolves.toEqual({
      admin: { id: '1', name: 'A', email: 'a@x.com' },
      mfaRequired: false,
    });
  });
});
