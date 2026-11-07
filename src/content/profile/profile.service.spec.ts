import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { ProfileService } from './profile.service.js';

function build(existing: any = null) {
  const tx = { restaurantProfile: { upsert: vi.fn(async ({ create, update }: any) => ({ id: 1, ...existing, ...(existing ? update : create) })) }, auditLog: { create: vi.fn() } };
  const prisma = {
    restaurantProfile: { findUnique: vi.fn(async () => existing) },
    $transaction: vi.fn(async (fn: (x: typeof tx) => unknown) => fn(tx)),
  };
  const access = { assertCanManage: vi.fn(async () => undefined) };
  const images = { releaseIfUnused: vi.fn(async () => undefined) };
  return { svc: new ProfileService(prisma as never, access as never, images as never), prisma, tx, access, images };
}

describe('ProfileService', () => {
  it('always uses the single row id=1', async () => {
    const { svc, tx } = build();
    await svc.update(1, { name: 'Cafe' });
    expect(tx.restaurantProfile.upsert.mock.calls[0][0].where).toEqual({ id: 1 });
    expect(tx.restaurantProfile.upsert.mock.calls[0][0].create.id).toBe(1);
  });

  it('keeps omitted fields, clears null fields', async () => {
    const { svc, tx, images } = build({
      id: 1,
      name: 'Old',
      phone: '+251911',
      logo_url: 'https://l/1.png',
      photo_url: null,
    });
    await svc.update(1, { name: 'New', logo_url: null });
    const update = tx.restaurantProfile.upsert.mock.calls[0][0].update;
    expect(update).toEqual({ name: 'New', logo_url: null }); // phone untouched
    expect(images.releaseIfUnused).toHaveBeenCalledWith('https://l/1.png');
    expect(tx.restaurantProfile.upsert.mock.invocationCallOrder[0]).toBeLessThan(images.releaseIfUnused.mock.invocationCallOrder[0]);
  });

  it('removes the replaced logo only after saving', async () => {
    const { svc, tx, images } = build({ id: 1, name: 'Old', logo_url: 'https://l/1.png', photo_url: null });
    await svc.update(1, { name: 'Old', logo_url: 'https://l/2.png' });
    expect(images.releaseIfUnused).toHaveBeenCalledWith('https://l/1.png');
    expect(tx.restaurantProfile.upsert.mock.invocationCallOrder[0]).toBeLessThan(images.releaseIfUnused.mock.invocationCallOrder[0]);
  });

  it('needs latitude and longitude together', async () => {
    const { svc, prisma } = build();
    await expect(svc.update(1, { name: 'Cafe', latitude: 9.03 })).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('owners/admins only', async () => {
    const { svc, access } = build();
    access.assertCanManage.mockRejectedValue(new ForbiddenException());
    await expect(svc.update(1, { name: 'x' })).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('public view 404s before setup and exposes only public columns', async () => {
    await expect(build(null).svc.getPublic()).rejects.toBeInstanceOf(NotFoundException);
    const { svc, prisma } = build({ id: 1, name: 'Cafe' });
    await svc.getPublic();
    const select = (prisma.restaurantProfile.findUnique.mock.calls.at(-1) as any)[0].select;
    expect(select).not.toHaveProperty('id');
    expect(select).not.toHaveProperty('updated_at');
  });
});
