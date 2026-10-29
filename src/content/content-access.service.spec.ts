import { ForbiddenException } from '@nestjs/common';
import { ContentAccessService } from './content-access.service.js';

const svc = (admin: unknown) =>
  new ContentAccessService({ admin: { findUnique: vi.fn(async () => admin) } } as never);

describe('ContentAccessService', () => {
  it.each(['owner', 'admin'])('allows an active %s', async (role) => {
    await expect(svc({ role, is_active: true }).assertCanManage(1)).resolves.toBeUndefined();
  });
  it('rejects staff', async () => {
    await expect(svc({ role: 'staff', is_active: true }).assertCanManage(1)).rejects.toBeInstanceOf(ForbiddenException);
  });
  it('rejects deactivated and unknown admins', async () => {
    await expect(svc({ role: 'owner', is_active: false }).assertCanManage(1)).rejects.toBeInstanceOf(ForbiddenException);
    await expect(svc(null).assertCanManage(1)).rejects.toBeInstanceOf(ForbiddenException);
  });
});
