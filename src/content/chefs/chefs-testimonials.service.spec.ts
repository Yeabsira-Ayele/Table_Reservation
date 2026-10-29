import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { ChefsService } from './chefs.service.js';
import { TestimonialsService } from '../testimonials/testimonials.service.js';

function deps(model: 'chef' | 'testimonial') {
  const tx = { [model]: { create: vi.fn(), update: vi.fn(), delete: vi.fn() }, auditLog: { create: vi.fn() } };
  const prisma = {
    [model]: { findUnique: vi.fn(), findMany: vi.fn() },
    $transaction: vi.fn(async (fn: (t: typeof tx) => unknown) => fn(tx)),
  };
  const access = { assertCanManage: vi.fn(async () => undefined) };
  const images = { releaseIfUnused: vi.fn(async () => undefined) };
  return { tx: tx as any, prisma: prisma as any, access, images };
}

describe('ChefsService', () => {
  const make = () => {
    const d = deps('chef');
    return { ...d, svc: new ChefsService(d.prisma, d.access as never, d.images as never) };
  };

  it('requires owner/admin for every write', async () => {
    const { svc, access, prisma } = make();
    access.assertCanManage.mockRejectedValue(new ForbiddenException());
    await expect(svc.create(1, { name: 'A' })).rejects.toBeInstanceOf(ForbiddenException);
    await expect(svc.update(1, 1, { name: 'A' })).rejects.toBeInstanceOf(ForbiddenException);
    await expect(svc.setStatus(1, 1, false)).rejects.toBeInstanceOf(ForbiddenException);
    await expect(svc.remove(1, 1)).rejects.toBeInstanceOf(ForbiddenException);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('creates active by default and supports status changes', async () => {
    const { svc, prisma, tx } = make();
    tx.chef.create.mockResolvedValue({ chef_id: 1 });
    await svc.create(1, { name: ' Abebe ' });
    expect(tx.chef.create.mock.calls[0][0].data).toMatchObject({ name: 'Abebe', is_active: true, sort_order: 0 });
    prisma.chef.findUnique.mockResolvedValue({ chef_id: 1, is_active: true, photo_url: null });
    tx.chef.update.mockResolvedValue({ chef_id: 1, is_active: false });
    expect((await svc.setStatus(1, 1, false)).is_active).toBe(false);
  });

  it('cleans the photo after delete, and 404s unknown chefs', async () => {
    const { svc, prisma, tx, images } = make();
    prisma.chef.findUnique.mockResolvedValueOnce(null);
    await expect(svc.remove(1, 7)).rejects.toBeInstanceOf(NotFoundException);
    prisma.chef.findUnique.mockResolvedValueOnce({ chef_id: 7, name: 'A', photo_url: 'https://p/1.jpg' });
    await svc.remove(1, 7);
    expect(tx.chef.delete).toHaveBeenCalled();
    expect(images.releaseIfUnused).toHaveBeenCalledWith('https://p/1.jpg');
  });
});

describe('TestimonialsService', () => {
  const make = () => {
    const d = deps('testimonial');
    return { ...d, svc: new TestimonialsService(d.prisma, d.access as never, d.images as never) };
  };

  it('new testimonials are unpublished unless asked', async () => {
    const { svc, tx } = make();
    tx.testimonial.create.mockResolvedValue({ testimonial_id: 1 });
    await svc.create(1, { customer_name: 'Sara', description: 'Great' });
    expect(tx.testimonial.create.mock.calls[0][0].data.is_published).toBe(false);
  });

  it('publishes / unpublishes', async () => {
    const { svc, prisma, tx } = make();
    prisma.testimonial.findUnique.mockResolvedValue({ testimonial_id: 1, is_published: false });
    tx.testimonial.update.mockResolvedValue({ testimonial_id: 1, is_published: true });
    expect((await svc.setPublished(1, 1, true)).is_published).toBe(true);
    expect(tx.testimonial.update.mock.calls[0][0].data).toEqual({ is_published: true });
  });

  it('blocks non-managers and 404s unknown rows', async () => {
    const { svc, access, prisma } = make();
    access.assertCanManage.mockRejectedValueOnce(new ForbiddenException());
    await expect(svc.setPublished(1, 1, true)).rejects.toBeInstanceOf(ForbiddenException);
    prisma.testimonial.findUnique.mockResolvedValue(null);
    await expect(svc.remove(1, 1)).rejects.toBeInstanceOf(NotFoundException);
  });
});
