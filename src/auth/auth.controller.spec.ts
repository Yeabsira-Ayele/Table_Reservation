import { HttpException } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import { AuthController } from './auth.controller.js';
import { CredentialsService } from './credentials.service.js';
import { LoginRateLimiter } from './login-rate-limiter.js';
import { PrismaService } from '../prisma/prisma.service.js';

function build(adminOk = false) {
  const credentials: any = {
    verify: vi.fn(async () =>
      adminOk ? { id: '1', name: 'A', email: 'a@x.com' } : null,
    ),
  };
  const signIn: any = {
    signIn: vi.fn(async () => ({ session: { mfa: null } })),
  };
  const controller = new AuthController(
    credentials,
    signIn,
    new LoginRateLimiter(),
    { closeUser: vi.fn() } as never,
  );
  const headers: Record<string, string> = {};
  const res: any = { setHeader: (k: string, v: string) => (headers[k] = v) };
  const req: any = { ip: '10.0.0.1' };
  const attempt = (email = 'a@x.com') =>
    controller.signIn({ email, password: 'pw' }, req, res);
  return { attempt, credentials, headers, controller };
}

describe('AuthController.me', () => {
  it('returns the authenticated admin role for role-based dashboard controls', () => {
    const { controller } = build();
    expect(
      controller.me({
        id: '1',
        name: 'Admin',
        email: 'admin@example.com',
        role: 'admin',
      }),
    ).toEqual({
      id: '1',
      name: 'Admin',
      email: 'admin@example.com',
      role: 'admin',
    });
  });
});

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

describe('AuthController.signIn credentials', () => {
  it('accepts a seeded scrypt password hash through the complete login flow', async () => {
    const passwordHasher = new PasswordHasher({ logN: 10 });
    const password = 'seeded-admin-password';
    const hashedPassword = await passwordHasher.hash(password);
    const findUnique = vi.fn().mockResolvedValue({
      admin_id: 7,
      name: 'Admin',
      email: 'admin@example.com',
      hashed_password: hashedPassword,
      is_active: true,
      role: 'admin',
    });
    const prisma = {
      admin: { findUnique },
    } as unknown as PrismaService;
    const credentials = new CredentialsService(prisma, passwordHasher);
    const signIn: any = {
      signIn: vi.fn(async () => ({ session: { mfa: null } })),
    };
    const controller = new AuthController(
      credentials,
      signIn,
      new LoginRateLimiter(),
      { closeUser: vi.fn() } as never,
    );
    const response = await controller.signIn(
      { email: ' Admin@Example.com ', password },
      { ip: '10.0.0.2' } as any,
      { setHeader: vi.fn() } as any,
    );

    expect(findUnique).toHaveBeenCalledWith({
      where: { email: 'admin@example.com' },
    });
    expect(signIn.signIn).toHaveBeenCalledWith('7', { method: 'password' });
    expect(response).toEqual({
      admin: { id: '7', name: 'Admin', email: 'admin@example.com', role: 'admin' },
      mfaRequired: false,
    });
  });
});
