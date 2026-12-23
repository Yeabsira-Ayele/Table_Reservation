import 'reflect-metadata';
import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import type { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AdminRole } from '@prisma/client';
import { describe, expect, it, vi } from 'vitest';
import { OrdersController } from '../orders/orders.controller.js';
import { ReportsController } from '../reports/reports.controller.js';
import { SettlementsController } from '../settlements/settlements.controller.js';
import { StaffAccountsController } from '../staff-accounts/staff-accounts.controller.js';
import { RolePolicyGuard } from './role-policy.guard.js';

function makeContext(
  handler: (...args: never[]) => unknown,
  controller: new (...args: never[]) => unknown,
  user?: { id: string; role: AdminRole } | null,
): ExecutionContext {
  const req = { user };
  return {
    getHandler: () => handler,
    getClass: () => controller,
    switchToHttp: () => ({ getRequest: () => req }),
  } as unknown as ExecutionContext;
}

class LegacyAdminController {
  list() {
    return [];
  }
}

describe('RolePolicyGuard (deny-by-default)', () => {
  const reflector = new Reflector();
  const guard = new RolePolicyGuard(reflector);

  it('denies waiter and cashier on unannotated legacy admin routes', async () => {
    const handler = Object.getOwnPropertyDescriptor(
      LegacyAdminController.prototype,
      'list',
    )!.value;
    await expect(
      guard.canActivate(
        makeContext(handler, LegacyAdminController, {
          id: '1',
          role: AdminRole.waiter,
        }),
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
    await expect(
      guard.canActivate(
        makeContext(handler, LegacyAdminController, {
          id: '2',
          role: AdminRole.cashier,
        }),
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('allows owner, admin and legacy staff on unannotated legacy admin routes', async () => {
    const handler = Object.getOwnPropertyDescriptor(
      LegacyAdminController.prototype,
      'list',
    )!.value;
    for (const role of [AdminRole.owner, AdminRole.admin, AdminRole.staff]) {
      await expect(
        guard.canActivate(
          makeContext(handler, LegacyAdminController, { id: '1', role }),
        ),
      ).resolves.toBe(true);
    }
  });

  it('restricts ReportsController strictly to owner and admin (403 for waiter, cashier, staff)', async () => {
    const handler = Object.getOwnPropertyDescriptor(
      ReportsController.prototype,
      'getReports',
    )!.value;
    for (const role of [AdminRole.owner, AdminRole.admin]) {
      await expect(
        guard.canActivate(
          makeContext(handler, ReportsController, { id: '1', role }),
        ),
      ).resolves.toBe(true);
    }
    for (const role of [AdminRole.waiter, AdminRole.cashier, AdminRole.staff]) {
      await expect(
        guard.canActivate(
          makeContext(handler, ReportsController, { id: '1', role }),
        ),
      ).rejects.toBeInstanceOf(ForbiddenException);
    }
  });

  it('restricts StaffAccountsController strictly to owner and admin', async () => {
    const handler = Object.getOwnPropertyDescriptor(
      StaffAccountsController.prototype,
      'list',
    )!.value;
    await expect(
      guard.canActivate(
        makeContext(handler, StaffAccountsController, {
          id: '1',
          role: AdminRole.cashier,
        }),
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
    await expect(
      guard.canActivate(
        makeContext(handler, StaffAccountsController, {
          id: '1',
          role: AdminRole.staff,
        }),
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
    await expect(
      guard.canActivate(
        makeContext(handler, StaffAccountsController, {
          id: '1',
          role: AdminRole.owner,
        }),
      ),
    ).resolves.toBe(true);
  });

  it('restricts cashier order queue and settlement creation to cashier/admin/owner', async () => {
    const listCashier = Object.getOwnPropertyDescriptor(
      OrdersController.prototype,
      'listForCashier',
    )!.value;
    const createSettlement = Object.getOwnPropertyDescriptor(
      SettlementsController.prototype,
      'create',
    )!.value;

    await expect(
      guard.canActivate(
        makeContext(listCashier, OrdersController, {
          id: '1',
          role: AdminRole.waiter,
        }),
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
    await expect(
      guard.canActivate(
        makeContext(listCashier, OrdersController, {
          id: '1',
          role: AdminRole.staff,
        }),
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
    await expect(
      guard.canActivate(
        makeContext(createSettlement, SettlementsController, {
          id: '1',
          role: AdminRole.waiter,
        }),
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
    await expect(
      guard.canActivate(
        makeContext(createSettlement, SettlementsController, {
          id: '1',
          role: AdminRole.cashier,
        }),
      ),
    ).resolves.toBe(true);
  });

  it('invokes AuthenticationGuard first when req.user is missing', async () => {
    const handler = Object.getOwnPropertyDescriptor(
      ReportsController.prototype,
      'getReports',
    )!.value;
    const req: { user?: { id: string; role: AdminRole } } = {};
    const authGuard = {
      canActivate: vi.fn().mockImplementation(async () => {
        req.user = { id: '9', role: AdminRole.owner };
        return true;
      }),
    };
    const g = new RolePolicyGuard(reflector, authGuard as never);
    const ctx = {
      getHandler: () => handler,
      getClass: () => ReportsController,
      switchToHttp: () => ({ getRequest: () => req }),
    } as unknown as ExecutionContext;
    await expect(g.canActivate(ctx)).resolves.toBe(true);
    expect(authGuard.canActivate).toHaveBeenCalledTimes(1);
  });

  it('throws UnauthorizedException when no user is attached', async () => {
    const handler = Object.getOwnPropertyDescriptor(
      ReportsController.prototype,
      'getReports',
    )!.value;
    await expect(
      guard.canActivate(makeContext(handler, ReportsController, undefined)),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
